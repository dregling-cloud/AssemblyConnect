import * as db from "./db";
import { sendExclusiveLeadAlert, sendOpenLeadAlerts } from "./emailService";

const CHECK_INTERVAL_MS = 5 * 60 * 1000; // Check every 5 minutes

/**
 * Periodic job that:
 * 1. Transitions expired exclusive leads to "open" status
 * 2. Sends open-lead alert emails to category performers
 * 3. Expires old open leads (after 10 days)
 * 4. Sends any pending exclusive lead alerts that weren't sent yet
 */
async function runLeadTransitionCheck() {
  try {
    // 1. Transition expired exclusive leads and get their IDs
    const transitionedIds = await db.transitionExpiredLeadsWithIds();

    if (transitionedIds.length > 0) {
      console.log(`[LeadCron] Transitioned ${transitionedIds.length} leads from exclusive to open: [${transitionedIds.join(", ")}]`);

      // 2. Send open-lead alerts for newly transitioned leads
      for (const leadId of transitionedIds) {
        try {
          const sentCount = await sendOpenLeadAlerts(leadId);
          console.log(`[LeadCron] Sent ${sentCount} open-lead alerts for lead #${leadId}`);
        } catch (err) {
          console.error(`[LeadCron] Failed to send open-lead alerts for lead #${leadId}:`, err);
        }
      }
    }

    // 3. Expire old open leads (after 10 days)
    const expiredCount = await db.expireOldOpenLeads();
    if (expiredCount > 0) {
      console.log(`[LeadCron] Expired ${expiredCount} old open leads (10+ days old)`);
    }

    // 4. Check for any un-notified exclusive leads (in case initial send failed)
    const unnotifiedExclusive = await db.getUnnotifiedExclusiveLeads();
    for (const lead of unnotifiedExclusive) {
      try {
        await sendExclusiveLeadAlert(lead.id);
        console.log(`[LeadCron] Sent retry exclusive alert for lead #${lead.id}`);
      } catch (err) {
        console.error(`[LeadCron] Failed to send retry exclusive alert for lead #${lead.id}:`, err);
      }
    }

    // 5. Check for any un-notified open leads (in case transition alerts failed)
    const unnotifiedOpen = await db.getUnnotifiedOpenLeads();
    for (const lead of unnotifiedOpen) {
      try {
        const sentCount = await sendOpenLeadAlerts(lead.id);
        console.log(`[LeadCron] Sent retry open alerts for lead #${lead.id} (${sentCount} performers)`);
      } catch (err) {
        console.error(`[LeadCron] Failed to send retry open alerts for lead #${lead.id}:`, err);
      }
    }
  } catch (err) {
    console.error("[LeadCron] Error in lead transition check:", err);
  }
}

/**
 * Start the periodic lead transition checker.
 * Runs immediately on startup, then every CHECK_INTERVAL_MS.
 */
export function startLeadCron() {
  console.log(`[LeadCron] Starting lead transition checker (interval: ${CHECK_INTERVAL_MS / 1000}s)`);

  // Run immediately on startup
  setTimeout(() => {
    runLeadTransitionCheck().catch(console.error);
  }, 5000); // Small delay to let DB connect

  // Then run periodically
  setInterval(() => {
    runLeadTransitionCheck().catch(console.error);
  }, CHECK_INTERVAL_MS);
}
