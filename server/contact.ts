import { getDb } from "./db";
import { contactSubmissions, type InsertContactSubmission } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export async function submitContactForm(data: InsertContactSubmission) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(contactSubmissions).values(data);
  return result;
}

export async function getContactSubmissions(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  const submissions = await db
    .select()
    .from(contactSubmissions)
    .orderBy(contactSubmissions.createdAt)
    .limit(limit)
    .offset(offset);
  return submissions;
}

export async function getContactSubmissionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const submission = await db
    .select()
    .from(contactSubmissions)
    .where(eq(contactSubmissions.id, id));
  return submission[0];
}

export async function updateContactSubmissionStatus(
  id: number,
  status: "new" | "read" | "responded" | "archived",
  adminNotes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const updates: any = { status };
  if (adminNotes) {
    updates.adminNotes = adminNotes;
  }
  const result = await db
    .update(contactSubmissions)
    .set(updates)
    .where(eq(contactSubmissions.id, id));
  return result;
}

export async function deleteContactSubmission(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db
    .delete(contactSubmissions)
    .where(eq(contactSubmissions.id, id));
  return result;
}
