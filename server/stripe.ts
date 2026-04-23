import Stripe from "stripe";
import { Router, raw, json } from "express";
import express from "express";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-03-31.basil" as any,
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

export function createStripeRouter() {
  const router = Router();

  // Webhook must use raw body for signature verification
  router.post("/webhook", raw({ type: "application/json" }), async (req, res) => {
    const sig = req.headers["stripe-signature"];
    if (!sig) {
      return res.status(400).json({ error: "Missing stripe-signature header" });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("[Stripe Webhook] Signature verification failed:", err.message);
      return res.status(400).json({ error: `Webhook Error: ${err.message}` });
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Stripe Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log(`[Stripe Webhook] Received event: ${event.type} (${event.id})`);

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const leadId = parseInt(session.metadata?.lead_id ?? "0", 10);
          const userId = parseInt(session.metadata?.user_id ?? "0", 10);
          const performerId = parseInt(session.metadata?.performer_id ?? "0", 10);
          const amountCents = session.amount_total ?? 0;

          if (!leadId || !userId || !performerId) {
            console.error("[Stripe Webhook] Missing metadata in checkout session");
            break;
          }

          // Check if already purchased by this user
          const alreadyPurchased = await db.hasPerformerPurchasedLead(userId, leadId);
          if (alreadyPurchased) {
            console.log(`[Stripe Webhook] Lead ${leadId} already purchased by user ${userId}`);
            break;
          }

          // Create purchase record
          await db.createLeadPurchase({
            leadId,
            performerId,
            userId,
            amountCents,
            stripePaymentIntentId: session.payment_intent as string,
            stripeStatus: "succeeded",
          });

          // Get lead details
          const lead = await db.getLeadById(leadId);
          if (lead && lead.status === "exclusive") {
            await db.markLeadPurchased(leadId);
          }

          // Send purchase receipt email immediately after payment
          const { sendPurchaseReceipt, sendPurchaseConfirmation, sendLeadPurchasedNotification } = await import("./emailService");
          sendPurchaseReceipt(leadId, performerId, amountCents, session.id).catch((err: unknown) => {
            console.error("[Stripe Webhook] Failed to send purchase receipt email:", err);
          });

          // Send purchase confirmation email with FULL contact info to the performer
          sendPurchaseConfirmation(leadId, performerId, amountCents).catch((err: unknown) => {
            console.error("[Stripe Webhook] Failed to send purchase confirmation email:", err);
          });

          // Send notification email to school that a performer purchased their lead
          if (lead) {
            const performer = await db.getPerformerProfileById(performerId);
            const show = await db.getShowById(lead.showId);
            if (performer && show) {
              sendLeadPurchasedNotification(
                lead.schoolName,
                show.title,
                performer.businessName,
                performer.contactEmail,
                lead.city,
                lead.state
              ).catch((err: unknown) => {
                console.error("[Stripe Webhook] Failed to send lead purchased notification:", err);
              });
            }
          }

          // Notify admin
          const performer = await db.getPerformerProfileById(performerId);
          notifyOwner({
            title: "Lead Purchased",
            content: `${performer?.businessName ?? "A performer"} purchased lead #${leadId} for $${(amountCents / 100).toFixed(2)}. Full contact info has been emailed to the performer.`,
          }).catch(() => {});

          console.log(`[Stripe Webhook] Lead ${leadId} purchased by user ${userId} for $${(amountCents / 100).toFixed(2)}. Confirmation email sent.`);
          break;
        }

        default:
          console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
      }
    } catch (err) {
      console.error("[Stripe Webhook] Error processing event:", err);
    }

    res.json({ received: true });
  });

  return router;
}

// Helper to create a checkout session for a lead purchase
export async function createLeadCheckoutSession(params: {
  leadId: number;
  userId: number;
  performerId: number;
  userEmail: string;
  userName: string;
  showTitle: string;
  city: string;
  state: string;
  priceCents: number;
  origin: string;
}) {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: params.userEmail,
    allow_promotion_codes: true,
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: params.priceCents,
          product_data: {
            name: `Lead: ${params.showTitle}`,
            description: `School inquiry from ${params.city}, ${params.state}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      lead_id: params.leadId.toString(),
      user_id: params.userId.toString(),
      performer_id: params.performerId.toString(),
    },
    client_reference_id: params.userId.toString(),
    success_url: `${params.origin}/dashboard?tab=purchased&purchase=success&lead=${params.leadId}`,
    cancel_url: `${params.origin}/dashboard?tab=leads&purchase=cancelled`,
  });

  return session;
}

export function createStripeRouterWithPublicCheckout() {
  const router = createStripeRouter();

  // Public checkout endpoint (for email links - no auth required)
  router.post("/public-checkout", json(), async (req, res) => {
    try {
      const { leadId, performerId, token } = req.body;

      if (!leadId || !performerId || !token) {
        return res.status(400).json({ error: "Missing required parameters" });
      }

      // Validate payment token
      const paymentToken = await db.getPaymentToken(token);
      if (!paymentToken) {
        return res.status(400).json({ error: "Invalid or expired payment token" });
      }

      // Verify token matches the request
      if (paymentToken.leadId !== leadId || paymentToken.performerId !== performerId) {
        return res.status(400).json({ error: "Token does not match lead or performer" });
      }

      // Get lead and performer details
      const lead = await db.getLeadById(leadId);
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }

      const performer = await db.getPerformerProfileById(performerId);
      if (!performer) {
        return res.status(404).json({ error: "Performer not found" });
      }

      // Get show details
      const show = await db.getShowById(lead.showId);
      const showTitle = show?.title || "Unknown Show";

      // Create Stripe checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `Lead: ${showTitle} - ${lead.city}, ${lead.state}`,
                description: `${paymentToken.isExclusive ? "Exclusive" : "Open"} lead for ${performer.businessName}`,
              },
              unit_amount: paymentToken.priceCents,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${req.headers.origin || "http://localhost:3000"}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin || "http://localhost:3000"}/checkout-cancelled`,
        metadata: {
          lead_id: leadId.toString(),
          performer_id: performerId.toString(),
          performer_email: performer.contactEmail,
          payment_token: token,
          is_exclusive: paymentToken.isExclusive.toString(),
          user_id: performerId.toString(),
        },
      });

      // Mark token as used
      await db.markPaymentTokenUsed(token);

      return res.json({ checkoutUrl: session.url, sessionId: session.id });
    } catch (error) {
      console.error("[Stripe] Public checkout error:", error);
      return res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  return router;
}
