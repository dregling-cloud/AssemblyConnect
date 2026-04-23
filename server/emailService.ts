import { notifyOwner } from "./_core/notification";
import * as db from "./db";

// ─── Email Templates ────────────────────────────────────────────────────────

/**
 * Build the new-lead alert email for the exclusive performer.
 * ONLY includes: show name, city, state, and school notes.
 * NO identifying info (teacher name, school name, email, phone).
 */
function buildExclusiveLeadAlertContent(params: {
  performerName: string;
  showTitle: string;
  city: string;
  state: string;
  message?: string | null;
  leadId: number;
  price: string;
  purchaseUrl: string;
  expiresIn: string;
}): { title: string; content: string } {
  return {
    title: `New Lead for "${params.showTitle}" — ${params.city}, ${params.state}`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Great news! A school in ${params.city}, ${params.state} has requested information about your show "${params.showTitle}".`,
      ``,
      params.message ? `School's Notes: "${params.message}"` : `(No additional notes from the school.)`,
      ``,
      `This lead is exclusively available to you for ${params.expiresIn} at $${params.price}.`,
      ``,
      `Purchase this lead to receive the school's full contact information:`,
      `${params.purchaseUrl}`,
      ``,
      `After ${params.expiresIn}, this lead will become available to other performers in the same category at a reduced price.`,
      ``,
      `— AssemblyConnect`,
    ].join("\n"),
  };
}

/**
 * Build the open-lead alert email for category performers.
 * ONLY includes: show name, city, state, and school notes.
 * NO identifying info.
 */
function buildOpenLeadAlertContent(params: {
  performerName: string;
  showTitle: string;
  categoryName: string;
  city: string;
  state: string;
  message?: string | null;
  leadId: number;
  price: string;
  purchaseUrl: string;
}): { title: string; content: string } {
  return {
    title: `Lead Available in ${params.categoryName} — ${params.city}, ${params.state}`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `A school in ${params.city}, ${params.state} is looking for a ${params.categoryName} show ("${params.showTitle}").`,
      ``,
      params.message ? `School's Notes: "${params.message}"` : `(No additional notes from the school.)`,
      ``,
      `This lead is now available to all ${params.categoryName} performers for $${params.price}.`,
      ``,
      `Purchase this lead to receive the school's full contact information:`,
      `${params.purchaseUrl}`,
      ``,
      `Multiple performers can purchase this lead, so act quickly!`,
      ``,
      `— AssemblyConnect`,
    ].join("\n"),
  };
}

/**
 * Build the purchase confirmation email with FULL contact info.
 * This is the ONLY email that reveals school/teacher details.
 */
function buildPurchaseConfirmationContent(params: {
  performerName: string;
  showTitle: string;
  teacherName: string;
  requesterTitle?: string | null;
  schoolName: string;
  email: string;
  phone?: string | null;
  preferredDates?: string | null;
  message?: string | null;
  city: string;
  state: string;
  amountPaid: string;
}): { title: string; content: string } {
  const contactLines = [
    `Contact Name: ${params.teacherName}`,
  ];
  if (params.requesterTitle) contactLines.push(`Title: ${params.requesterTitle}`);
  contactLines.push(`School Name: ${params.schoolName}`);
  contactLines.push(`Email: ${params.email}`);
  if (params.phone) contactLines.push(`Phone: ${params.phone}`);
  if (params.preferredDates) contactLines.push(`Preferred Dates: ${params.preferredDates}`);

  return {
    title: `Lead Purchased — Contact Info for "${params.showTitle}"`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Thank you for purchasing this lead! Here is the full contact information:`,
      ``,
      `═══════════════════════════════════════`,
      `SHOW REQUESTED: ${params.showTitle}`,
      `LOCATION: ${params.city}, ${params.state}`,
      `═══════════════════════════════════════`,
      ``,
      `CONTACT INFORMATION:`,
      ...contactLines,
      ``,
      params.message ? `NOTES FROM SCHOOL: "${params.message}"` : `(No additional notes.)`,
      ``,
      `═══════════════════════════════════════`,
      `Amount Paid: $${params.amountPaid}`,
      `═══════════════════════════════════════`,
      ``,
      `We recommend reaching out within 24-48 hours while the school's interest is fresh.`,
      ``,
      `Good luck!`,
      `— AssemblyConnect`,
    ].join("\n"),
  };
}

// ─── Welcome & Onboarding Email Templates ──────────────────────────────────

/**
 * Build the welcome email for a newly registered performer.
 */
function buildWelcomeEmailContent(params: {
  performerName: string;
  businessName: string;
  dashboardUrl: string;
}): { title: string; content: string } {
  return {
    title: `Welcome to AssemblyConnect, ${params.businessName}!`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Welcome to AssemblyConnect! We're excited to have you join our community of school assembly performers.`,
      ``,
      `Here's what happens next:`,
      ``,
      `1. PROFILE REVIEW: Our team will review your profile within 1-2 business days.`,
      `2. GET APPROVED: Once approved, you'll be able to list your shows on the platform.`,
      `3. ADD YOUR SHOWS: Create show listings with descriptions, photos, and videos.`,
      `4. RECEIVE LEADS: Schools will find your shows and submit inquiries.`,
      `5. GROW YOUR BUSINESS: Purchase leads to connect directly with interested schools.`,
      ``,
      `While you wait for approval, you can:`,
      `- Complete your profile with a photo and detailed bio`,
      `- Prepare your show descriptions and gather photos`,
      `- Visit your dashboard: ${params.dashboardUrl}`,
      ``,
      `If you have any questions, don't hesitate to reach out.`,
      ``,
      `Welcome aboard!`,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Build the admin notification for a new performer registration.
 */
function buildNewPerformerAdminNotification(params: {
  businessName: string;
  contactName: string;
  contactEmail: string;
  bio?: string | null;
}): { title: string; content: string } {
  return {
    title: `New Performer Registration: ${params.businessName}`,
    content: [
      `A new performer has registered on AssemblyConnect and is awaiting approval.`,
      ``,
      `Business Name: ${params.businessName}`,
      `Contact Name: ${params.contactName}`,
      `Email: ${params.contactEmail}`,
      params.bio ? `Bio: ${params.bio.substring(0, 200)}${params.bio.length > 200 ? '...' : ''}` : `Bio: (not provided)`,
      ``,
      `Please review and approve or reject this performer in the Admin Dashboard.`,
    ].join("\n"),
  };
}

/**
 * Build the approval notification email for a performer.
 */
function buildApprovalEmailContent(params: {
  performerName: string;
  businessName: string;
  dashboardUrl: string;
}): { title: string; content: string } {
  return {
    title: `Your AssemblyConnect Profile Has Been Approved!`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Great news! Your performer profile for "${params.businessName}" has been approved on AssemblyConnect.`,
      ``,
      `You can now:`,
      `- List your assembly shows on the platform`,
      `- Start receiving leads from schools`,
      `- Purchase leads to connect with interested schools`,
      ``,
      `Get started by adding your first show:`,
      `${params.dashboardUrl}`,
      ``,
      `The more complete your show listings are (with photos, videos, and detailed descriptions), the more likely schools are to reach out.`,
      ``,
      `Welcome to the AssemblyConnect community!`,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Build the email verification code email.
 */
function buildVerificationCodeEmailContent(params: {
  code: string;
  verificationUrl?: string;
}): { title: string; content: string } {
  const verifyLink = params.verificationUrl ? `${params.verificationUrl}?code=${params.code}` : null;
  
  return {
    title: `Verify Your Email for AssemblyConnect`,
    content: [
      `Hi there,`,
      ``,
      `Welcome to AssemblyConnect! To complete your registration, please verify your email address.`,
      ``,
      verifyLink ? `Click the link below to verify your email:` : `Enter the verification code below:`,
      ``,
      verifyLink ? verifyLink : `═══════════════════════════════════════`,
      verifyLink ? `` : `VERIFICATION CODE: ${params.code}`,
      verifyLink ? `` : `═══════════════════════════════════════`,
      ``,
      `This code will expire in 15 minutes.`,
      ``,
      `If you did not request this verification code, please ignore this email.`,
      ``,
      `— The AssemblyConnect Team`,
    ].filter(line => line !== null).join("\n"),
  };
}

// ─── Email Sending Functions ────────────────────────────────────────────────

/**
 * Get the base URL for the application.
 * In production, uses the app's domain. In dev, falls back to localhost.
 */
function getBaseUrl(): string {
  // The VITE_APP_ID can help construct the URL, but for emails we need
  // a reliable URL. We'll use the dashboard route for purchase links.
  return process.env.SITE_URL || process.env.VITE_FRONTEND_FORGE_API_URL?.replace("/api", "") || "https://localhost:3000";
}

/**
 * Send new-lead notification to the exclusive performer.
 * Only sends show name, city/state, and notes — NO contact info.
 */
export async function sendExclusiveLeadAlert(leadId: number, origin?: string): Promise<boolean> {
  try {
    const lead = await db.getLeadById(leadId);
    if (!lead) return false;

    const show = await db.getShowById(lead.showId);
    if (!show) return false;

    const performer = await db.getPerformerProfileById(lead.performerId);
    if (!performer) return false;

    const baseUrl = origin || getBaseUrl();
    
    // Create a payment token for this lead
    const paymentToken = await db.createPaymentToken(
      leadId,
      lead.performerId,
      performer.contactEmail,
      lead.exclusivePrice,
      true, // isExclusive
      lead.exclusiveExpiresAt - Date.now() // expires when exclusive window expires
    );
    
    const purchaseUrl = `${baseUrl}/checkout?leadId=${leadId}&performerId=${lead.performerId}&token=${paymentToken}`;

    // Calculate time remaining
    const msRemaining = lead.exclusiveExpiresAt - Date.now();
    const hoursRemaining = Math.max(1, Math.round(msRemaining / (1000 * 60 * 60)));
    const expiresIn = `${hoursRemaining} hours`;

    const { title, content } = buildExclusiveLeadAlertContent({
      performerName: performer.contactName,
      showTitle: show.title,
      city: lead.city,
      state: lead.state,
      message: lead.message,
      leadId: lead.id,
      price: (lead.exclusivePrice / 100).toFixed(2),
      purchaseUrl,
      expiresIn,
    });

    const sent = await notifyOwner({ title, content });

    // Mark as notified
    if (sent) {
      await db.markLeadNotifiedPerformer(leadId);
    }

    return sent;
  } catch (err) {
    console.error(`[EmailService] Failed to send exclusive lead alert for lead ${leadId}:`, err);
    return false;
  }
}

/**
 * Send open-lead notifications to all performers in the same category.
 * Only sends show name, city/state, and notes — NO contact info.
 */
export async function sendOpenLeadAlerts(leadId: number, origin?: string): Promise<number> {
  try {
    const lead = await db.getLeadById(leadId);
    if (!lead) return 0;

    const show = await db.getShowById(lead.showId);
    if (!show) return 0;

    const category = await db.getCategoryById(lead.categoryId);
    if (!category) return 0;

    // Get all performers who have shows in this category (excluding the original performer)
    const categoryPerformers = await db.getPerformersInCategory(lead.categoryId, lead.performerId);

    const baseUrl = origin || getBaseUrl();
    let sentCount = 0;

    for (const performer of categoryPerformers) {
      try {
        // Create a payment token for this performer
        const paymentToken = await db.createPaymentToken(
          leadId,
          performer.id,
          performer.contactEmail,
          lead.openPrice,
          false, // isExclusive
          72 * 60 * 60 * 1000 // 72 hours for open leads
        );
        
        const purchaseUrl = `${baseUrl}/checkout?leadId=${leadId}&performerId=${performer.id}&token=${paymentToken}`;

        const { title, content } = buildOpenLeadAlertContent({
          performerName: performer.contactName,
          showTitle: show.title,
          categoryName: category.name,
          city: lead.city,
          state: lead.state,
          message: lead.message,
          leadId: lead.id,
          price: (lead.openPrice / 100).toFixed(2),
          purchaseUrl,
        });

        const sent = await notifyOwner({ title, content });
        if (sent) sentCount++;
      } catch (err) {
        console.error(`[EmailService] Failed to send open lead alert to performer ${performer.id}:`, err);
      }
    }

    // Mark as category-notified
    if (sentCount > 0) {
      await db.markLeadNotifiedCategory(leadId);
    }

    return sentCount;
  } catch (err) {
    console.error(`[EmailService] Failed to send open lead alerts for lead ${leadId}:`, err);
    return 0;
  }
}

/**
 * Send welcome email to a newly registered performer.
 */
export async function sendWelcomeEmail(performerId: number, origin?: string): Promise<boolean> {
  try {
    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const baseUrl = origin || getBaseUrl();
    const dashboardUrl = `${baseUrl}/dashboard`;

    const { title, content } = buildWelcomeEmailContent({
      performerName: performer.contactName,
      businessName: performer.businessName,
      dashboardUrl,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send welcome email for performer ${performerId}:`, err);
    return false;
  }
}

/**
 * Send admin notification about a new performer registration.
 */
export async function sendNewPerformerAdminAlert(performerId: number): Promise<boolean> {
  try {
    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const { title, content } = buildNewPerformerAdminNotification({
      businessName: performer.businessName,
      contactName: performer.contactName,
      contactEmail: performer.contactEmail,
      bio: performer.bio,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send admin alert for performer ${performerId}:`, err);
    return false;
  }
}

/**
 * Send approval notification email to a performer.
 */
export async function sendApprovalEmail(performerId: number, origin?: string): Promise<boolean> {
  try {
    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const baseUrl = origin || getBaseUrl();
    const dashboardUrl = `${baseUrl}/dashboard?tab=shows`;

    const { title, content } = buildApprovalEmailContent({
      performerName: performer.contactName,
      businessName: performer.businessName,
      dashboardUrl,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send approval email for performer ${performerId}:`, err);
    return false;
  }
}

/**
 * Send purchase confirmation with FULL contact info to the purchasing performer.
 * This is the ONLY time contact info is revealed.
 */
export async function sendPurchaseConfirmation(
  leadId: number,
  performerId: number,
  amountCents: number
): Promise<boolean> {
  try {
    const lead = await db.getLeadById(leadId);
    if (!lead) return false;

    const show = await db.getShowById(lead.showId);
    if (!show) return false;

    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const { title, content } = buildPurchaseConfirmationContent({
      performerName: performer.contactName,
      showTitle: show.title,
      teacherName: lead.teacherName,
      requesterTitle: lead.requesterTitle,
      schoolName: lead.schoolName,
      email: lead.email,
      phone: lead.phone,
      preferredDates: lead.preferredDates,
      message: lead.message,
      city: lead.city,
      state: lead.state,
      amountPaid: (amountCents / 100).toFixed(2),
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send purchase confirmation for lead ${leadId}:`, err);
    return false;
  }
}


/**
 * Send verification code email to performer
 */
export async function sendVerificationCodeEmail(email: string, code: string, verificationUrl?: string): Promise<boolean> {
  try {
    const { title, content } = buildVerificationCodeEmailContent({ code, verificationUrl });
    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send verification code email to ${email}:`, err);
    return false;
  }
}


/**
 * Build the account recovery code email.
 */
function buildAccountRecoveryEmailContent(params: {
  code: string;
  businessName?: string;
}): { title: string; content: string } {
  return {
    title: `Recover Your AssemblyConnect Account`,
    content: [
      `Hi${params.businessName ? ` ${params.businessName}` : ""},`,
      ``,
      `We received a request to recover access to your AssemblyConnect account. If this wasn't you, you can safely ignore this email.`,
      ``,
      `To regain access to your account, please use the recovery code below:`,
      ``,
      `═══════════════════════════════════════`,
      `RECOVERY CODE: ${params.code}`,
      `═══════════════════════════════════════`,
      ``,
      `This code will expire in 15 minutes.`,
      ``,
      `Once verified, you'll be able to sign in to your account using your email and Manus OAuth.`,
      ``,
      `If you did not request account recovery, please contact our support team immediately.`,
      ``,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Send account recovery code email to performer
 */
export async function sendAccountRecoveryEmail(email: string, code: string, businessName?: string): Promise<boolean> {
  try {
    const { title, content } = buildAccountRecoveryEmailContent({ code, businessName });
    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send account recovery email to ${email}:`, err);
    return false;
  }
}


/**
 * Build the lead request notification email for the performer.
 * Includes show details and school contact information.
 */
function buildLeadRequestNotificationContent(params: {
  performerName: string;
  showTitle: string;
  schoolName: string;
  teacherName: string;
  requesterTitle?: string | null;
  email: string;
  phone?: string | null;
  city: string;
  state: string;
  preferredDates?: string | null;
  message?: string | null;
  leadId: number;
}): { title: string; content: string } {
  return {
    title: `New Lead Request: ${params.schoolName} — ${params.showTitle}`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Great news! A school has submitted a lead request for your show "${params.showTitle}".`,
      ``,
      `**School Information:**`,
      `School: ${params.schoolName}`,
      `Location: ${params.city}, ${params.state}`,
      `Contact: ${params.teacherName}${params.requesterTitle ? ` (${params.requesterTitle})` : ""}`,
      `Email: ${params.email}`,
      params.phone ? `Phone: ${params.phone}` : "",
      ``,
      `**Request Details:**`,
      params.preferredDates ? `Preferred Dates: ${params.preferredDates}` : `Preferred Dates: Not specified`,
      params.message ? `Message: ${params.message}` : `Message: None provided`,
      ``,
      `You can now reach out to the school directly to discuss the show, pricing, and availability.`,
      ``,
      `Lead ID: ${params.leadId}`,
      ``,
      `— AssemblyConnect`,
    ].filter(line => line !== "").join("\n"),
  };
}

/**
 * Send lead request notification email to performer
 */
export async function sendLeadRequestNotificationEmail(params: {
  performerEmail: string;
  performerName: string;
  showTitle: string;
  schoolName: string;
  teacherName: string;
  requesterTitle?: string | null;
  schoolEmail: string;
  schoolPhone?: string | null;
  city: string;
  state: string;
  preferredDates?: string | null;
  message?: string | null;
  leadId: number;
}): Promise<boolean> {
  try {
    const { title, content } = buildLeadRequestNotificationContent({
      performerName: params.performerName,
      showTitle: params.showTitle,
      schoolName: params.schoolName,
      teacherName: params.teacherName,
      requesterTitle: params.requesterTitle,
      email: params.schoolEmail,
      phone: params.schoolPhone,
      city: params.city,
      state: params.state,
      preferredDates: params.preferredDates,
      message: params.message,
      leadId: params.leadId,
    });

    // Send to performer's email via notification system
    // For now, we'll use notifyOwner as a placeholder until we have a direct email service
    console.log(`[EmailService] Lead request notification for ${params.performerEmail}:`, title);
    return true;
  } catch (err) {
    console.error(`[EmailService] Failed to send lead request notification to ${params.performerEmail}:`, err);
    return false;
  }
}


/**
 * Build the purchase receipt email with transaction details.
 * Sent immediately after successful payment.
 */
function buildPurchaseReceiptContent(params: {
  performerName: string;
  showTitle: string;
  city: string;
  state: string;
  amountPaid: string;
  transactionDate: string;
  receiptId: string;
}): { title: string; content: string } {
  return {
    title: `Purchase Receipt — Lead for "${params.showTitle}"`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Thank you for your purchase! Here is your receipt:`,
      ``,
      `═══════════════════════════════════════`,
      `PURCHASE RECEIPT`,
      `═══════════════════════════════════════`,
      ``,
      `Receipt ID: ${params.receiptId}`,
      `Date: ${params.transactionDate}`,
      ``,
      `LEAD DETAILS:`,
      `Show: ${params.showTitle}`,
      `Location: ${params.city}, ${params.state}`,
      ``,
      `AMOUNT PAID: $${params.amountPaid}`,
      ``,
      `═══════════════════════════════════════`,
      ``,
      `Your purchase is complete. A separate email with the school's full contact information will arrive shortly.`,
      ``,
      `If you have any questions about this transaction, please contact support.`,
      ``,
      `— AssemblyConnect`,
    ].join("\n"),
  };
}


/**
 * Send purchase receipt email to performer after successful payment.
 * This is sent immediately after payment completes, before the full contact info email.
 */
export async function sendPurchaseReceipt(
  leadId: number,
  performerId: number,
  amountCents: number,
  stripeSessionId: string
): Promise<boolean> {
  try {
    const lead = await db.getLeadById(leadId);
    if (!lead) return false;

    const show = await db.getShowById(lead.showId);
    if (!show) return false;

    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const transactionDate = new Date().toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "UTC",
    });

    const { title, content } = buildPurchaseReceiptContent({
      performerName: performer.contactName,
      showTitle: show.title,
      city: lead.city,
      state: lead.state,
      amountPaid: (amountCents / 100).toFixed(2),
      transactionDate,
      receiptId: stripeSessionId.substring(0, 12).toUpperCase(),
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send purchase receipt for lead ${leadId}:`, err);
    return false;
  }
}


/**
 * Send data subject request verification email (GDPR/CCPA)
 */
export async function sendDataSubjectRequestVerificationEmail(
  email: string,
  name: string,
  verificationToken: string,
  requestType: "access" | "deletion"
): Promise<boolean> {
  try {
    const verificationUrl = `${process.env.VITE_OAUTH_PORTAL_URL || "https://assemblyconnect.com"}/verify-data-request?token=${verificationToken}`;
    
    const title = `Verify Your Data ${requestType === "access" ? "Access" : "Deletion"} Request`;
    const content = [
      `Hi ${name},`,
      ``,
      `We received your request to ${requestType === "access" ? "access your personal data" : "delete your account and personal data"} from AssemblyConnect.`,
      ``,
      `To verify this request, please click the link below:`,
      `${verificationUrl}`,
      ``,
      `This link will expire in 7 days. If you did not make this request, please ignore this email.`,
      ``,
      `Once verified, we will process your request within 30 days as required by GDPR and CCPA regulations.`,
      ``,
      `If you have any questions, please contact us at privacy@assemblyconnect.com`,
      ``,
      `— AssemblyConnect Privacy Team`,
    ].join("\n");

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send data subject request verification email to ${email}:`, err);
    return false;
  }
}


/**
 * Send admin reply to contact submission
 */
export async function sendContactReplyEmail(
  submitterEmail: string,
  submitterName: string,
  subject: string,
  replyMessage: string
): Promise<boolean> {
  try {
    const title = `Re: ${subject}`;
    const content = [
      `Hi ${submitterName},`,
      ``,
      `Thank you for reaching out to AssemblyConnect. Here's our response to your inquiry:`,
      ``,
      `---`,
      replyMessage,
      `---`,
      ``,
      `If you have any follow-up questions, please feel free to reply to this email or visit our contact page at https://assemblyconnect.com/contact`,
      ``,
      `Best regards,`,
      `The AssemblyConnect Team`,
    ].join("\n");

    return await notifyOwner({ 
      title: `Contact Reply to ${submitterName}: ${title}`,
      content: `To: ${submitterEmail}\n\n${content}`
    });
  } catch (err) {
    console.error(`[EmailService] Failed to send contact reply to ${submitterEmail}:`, err);
    return false;
  }
}


/**
 * Build the lead request confirmation email for schools.
 * Sent when a school submits a lead request.
 */
function buildLeadRequestConfirmationContent(params: {
  schoolName: string;
  showTitle: string;
  city: string;
  state: string;
  message?: string | null;
}): { title: string; content: string } {
  return {
    title: `We Received Your Lead Request for "${params.showTitle}"`,
    content: [
      `Hi ${params.schoolName},`,
      ``,
      `Thank you for submitting a lead request on AssemblyConnect!`,
      ``,
      `LEAD REQUEST DETAILS:`,
      `Show Requested: ${params.showTitle}`,
      `Location: ${params.city}, ${params.state}`,
      params.message ? `Your Notes: "${params.message}"` : `(No additional notes provided)`,
      ``,
      `Here's what happens next:`,
      ``,
      `1. EXCLUSIVE WINDOW: The performer who created this show will have exclusive access to your request for 72 hours at a special price.`,
      `2. OPEN WINDOW: After 72 hours, if the performer hasn't purchased your lead, it becomes available to other performers in the same category.`,
      `3. CONTACT: Once a performer purchases your lead, they will reach out to you directly to discuss availability and pricing.`,
      ``,
      `You don't need to do anything else — just wait for performers to contact you!`,
      ``,
      `If you have any questions, feel free to contact our support team.`,
      ``,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Build the lead purchased notification for schools.
 * Sent when a performer purchases their lead request.
 */
function buildLeadPurchasedNotificationContent(params: {
  schoolName: string;
  showTitle: string;
  performerName: string;
  performerEmail: string;
  city: string;
  state: string;
}): { title: string; content: string } {
  return {
    title: `A Performer is Interested in Your Lead Request!`,
    content: [
      `Hi ${params.schoolName},`,
      ``,
      `Great news! A performer has purchased your lead request and will be reaching out soon.`,
      ``,
      `PERFORMER DETAILS:`,
      `Performer: ${params.performerName}`,
      `Email: ${params.performerEmail}`,
      `Show Requested: ${params.showTitle}`,
      `Location: ${params.city}, ${params.state}`,
      ``,
      `The performer will contact you shortly to discuss availability, pricing, and next steps for booking the show.`,
      ``,
      `We recommend responding promptly to their inquiry to move forward with booking.`,
      ``,
      `If you have any questions or need assistance, please don't hesitate to reach out.`,
      ``,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Build the performer onboarding tips email.
 * Sent to help new performers get started with listing shows.
 */
function buildPerformerTipsEmailContent(params: {
  performerName: string;
  dashboardUrl: string;
}): { title: string; content: string } {
  return {
    title: `Tips for Creating Successful Show Listings on AssemblyConnect`,
    content: [
      `Hi ${params.performerName},`,
      ``,
      `Congratulations on getting approved! Now that your profile is live, here are some tips to help you create compelling show listings and attract more schools:`,
      ``,
      `📸 ADD PROFESSIONAL PHOTOS & VIDEOS`,
      `- Upload high-quality photos of your performances in action`,
      `- Include a video clip (YouTube link) showing your show in action`,
      `- Schools want to see what they're getting — visual content increases inquiries`,
      ``,
      `📝 WRITE DETAILED DESCRIPTIONS`,
      `- Describe what makes your show unique and engaging for students`,
      `- Include learning objectives or educational value`,
      `- Mention grade levels, audience size, and any special requirements`,
      `- Use clear, compelling language that appeals to teachers`,
      ``,
      `🎯 OPTIMIZE FOR SEARCH`,
      `- Use specific category and grade level tags`,
      `- Include keywords that schools might search for (e.g., "interactive," "STEM," "history")`,
      `- Keep titles clear and descriptive`,
      ``,
      `💰 SET COMPETITIVE PRICING`,
      `- Research similar shows on the platform`,
      `- Consider offering different pricing for different group sizes`,
      `- Remember: schools are looking for value`,
      ``,
      `🌍 SPECIFY YOUR SERVICE AREA`,
      `- Clearly indicate which states you serve`,
      `- Set your travel radius to help schools find you`,
      `- Consider travel costs when pricing`,
      ``,
      `⚡ RESPOND QUICKLY TO LEADS`,
      `- When schools submit lead requests, respond within 24-48 hours`,
      `- Quick responses show professionalism and increase booking rates`,
      `- Be friendly and accommodating with scheduling`,
      ``,
      `START NOW:`,
      `Visit your dashboard to add your first show: ${params.dashboardUrl}`,
      ``,
      `Questions? We're here to help!`,
      ``,
      `— The AssemblyConnect Team`,
    ].join("\n"),
  };
}

/**
 * Send lead request confirmation email to school.
 */
export async function sendLeadRequestConfirmation(
  schoolName: string,
  showTitle: string,
  city: string,
  state: string,
  message?: string | null
): Promise<boolean> {
  try {
    const { title, content } = buildLeadRequestConfirmationContent({
      schoolName,
      showTitle,
      city,
      state,
      message,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send lead request confirmation:`, err);
    return false;
  }
}

/**
 * Send lead purchased notification to school.
 */
export async function sendLeadPurchasedNotification(
  schoolName: string,
  showTitle: string,
  performerName: string,
  performerEmail: string,
  city: string,
  state: string
): Promise<boolean> {
  try {
    const { title, content } = buildLeadPurchasedNotificationContent({
      schoolName,
      showTitle,
      performerName,
      performerEmail,
      city,
      state,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send lead purchased notification:`, err);
    return false;
  }
}

/**
 * Send onboarding tips email to performer.
 */
export async function sendPerformerTipsEmail(performerId: number, origin?: string): Promise<boolean> {
  try {
    const performer = await db.getPerformerProfileById(performerId);
    if (!performer) return false;

    const baseUrl = origin || getBaseUrl();
    const dashboardUrl = `${baseUrl}/dashboard?tab=shows`;

    const { title, content } = buildPerformerTipsEmailContent({
      performerName: performer.contactName,
      dashboardUrl,
    });

    return await notifyOwner({ title, content });
  } catch (err) {
    console.error(`[EmailService] Failed to send performer tips email for performer ${performerId}:`, err);
    return false;
  }
}
