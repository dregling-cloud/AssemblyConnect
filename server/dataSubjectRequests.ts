import { getDb } from "./db";
import { dataSubjectRequests } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

/**
 * Generate a secure verification token
 */
export function generateVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Submit a new data subject request (GDPR/CCPA)
 */
export async function submitDataSubjectRequest(input: {
  requestType: "access" | "deletion";
  requestorName: string;
  requestorEmail: string;
  requestorPhone?: string;
  jurisdiction: "gdpr" | "ccpa" | "other";
  reason?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const verificationToken = generateVerificationToken();
  const verificationTokenExpiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

  await db.insert(dataSubjectRequests).values({
    requestType: input.requestType,
    requestorName: input.requestorName,
    requestorEmail: input.requestorEmail,
    requestorPhone: input.requestorPhone,
    jurisdiction: input.jurisdiction,
    reason: input.reason,
    verificationToken,
    verificationTokenExpiresAt,
    isVerified: false,
    status: "pending",
  });

  return {
    verificationToken,
    verificationTokenExpiresAt,
  };
}

/**
 * Verify a data subject request via email token
 */
export async function verifyDataSubjectRequest(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const request = await db
    .select()
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.verificationToken, token))
    .limit(1);

  if (!request.length) {
    throw new Error("Invalid verification token");
  }

  const req = request[0];

  // Check if token has expired
  if (req.verificationTokenExpiresAt < Date.now()) {
    throw new Error("Verification token has expired");
  }

  // Update request to verified
  await db
    .update(dataSubjectRequests)
    .set({
      isVerified: true,
      verifiedAt: new Date(),
      status: "verified",
    })
    .where(eq(dataSubjectRequests.id, req.id));

  return req;
}

/**
 * Get a data subject request by ID
 */
export async function getDataSubjectRequest(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const request = await db
    .select()
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.id, id))
    .limit(1);

  return request[0] || null;
}

/**
 * Get all pending data subject requests (for admin)
 */
export async function getPendingDataSubjectRequests() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(dataSubjectRequests)
    .where(eq(dataSubjectRequests.status, "pending"));
}

/**
 * Update data subject request status
 */
export async function updateDataSubjectRequestStatus(
  id: number,
  status: "processing" | "completed" | "rejected",
  processingNotes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(dataSubjectRequests)
    .set({
      status,
      processingNotes,
      completedAt: status === "completed" ? new Date() : undefined,
    })
    .where(eq(dataSubjectRequests.id, id));
}
