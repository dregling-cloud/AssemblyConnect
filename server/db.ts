import { eq, and, ne, sql, desc, asc, like, inArray, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  categories, Category,
  performerProfiles, PerformerProfile,
  shows, Show,
  leads, Lead,
  leadPurchases, LeadPurchase,
  settings,
  reviews, Review,
  emailVerifications, EmailVerification,
  paymentTokens, PaymentToken, InsertPaymentToken,
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { randomBytes } from 'crypto';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; } else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  // Custom display order:
  // First: STEM, Character Education, Reading / Literacy (in this exact order)
  // Middle: All others alphabetically
  const priorityFirst = ['STEM', 'Character Education', 'Reading / Literacy'];
  const result = await db.select().from(categories).orderBy(asc(categories.name));
  // Get first priority categories in the exact order specified
  const first = priorityFirst.map(name => result.find(c => c.name === name)).filter(Boolean) as typeof result;
  const middle = result.filter(c => !priorityFirst.includes(c.name));
  // Return: first 3 + middle (rest alphabetically)
  return [...first, ...middle];
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result[0];
}

// ─── Performer Profiles ──────────────────────────────────────────────────────

export async function getPerformerProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(performerProfiles).where(eq(performerProfiles.userId, userId)).limit(1);
  return result[0];
}

export async function getPerformerProfileById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(performerProfiles).where(eq(performerProfiles.id, id)).limit(1);
  return result[0];
}

export async function createPerformerProfile(data: {
  userId: number; businessName: string; contactName: string; contactEmail: string;
  contactPhone?: string; bio?: string; website?: string; photoUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(performerProfiles).values(data);
  return result[0].insertId;
}

export async function updatePerformerProfile(id: number, data: Partial<{
  businessName: string; contactName: string; contactEmail: string;
  contactPhone: string; bio: string; website: string; photoUrl: string;
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(performerProfiles).set(data).where(eq(performerProfiles.id, id));
}

export async function updatePerformerStatus(id: number, status: "pending" | "approved" | "rejected", rejectionReason?: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const data: Record<string, unknown> = { status };
  if (rejectionReason !== undefined) data.rejectionReason = rejectionReason;
  await db.update(performerProfiles).set(data).where(eq(performerProfiles.id, id));
}

export async function getAllPerformerProfiles(statusFilter?: string) {
  const db = await getDb();
  if (!db) return [];
  if (statusFilter) {
    return db.select().from(performerProfiles)
      .where(eq(performerProfiles.status, statusFilter as any))
      .orderBy(desc(performerProfiles.createdAt));
  }
  return db.select().from(performerProfiles).orderBy(desc(performerProfiles.createdAt));
}

// ─── Shows ───────────────────────────────────────────────────────────────────

export async function createShow(data: {
  performerId: number; title: string; slug: string; description?: string;
  categoryId: number; gradeLevel?: string; states?: string[];
  travelRadius?: number; setupRequirements?: string; duration?: string;
  youtubeVideoUrl?: string; photoUrls?: string[];
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(shows).values(data as any);
  return result[0].insertId;
}

export async function updateShow(id: number, data: Partial<{
  title: string; slug: string; description: string; categoryId: number;
  gradeLevel: string; states: string[]; travelRadius: number;
  setupRequirements: string; duration: string; youtubeVideoUrl: string;
  featuredImageUrl: string; photoUrls: string[]; isActive: boolean;
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(shows).set(data as any).where(eq(shows.id, id));
}

export async function getShowById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shows).where(eq(shows.id, id)).limit(1);
  return result[0];
}

export async function getShowBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shows).where(eq(shows.slug, slug)).limit(1);
  return result[0];
}

export async function getShowsByPerformerId(performerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shows).where(eq(shows.performerId, performerId)).orderBy(desc(shows.createdAt));
}

export async function searchShows(filters: {
  categoryId?: number; gradeLevel?: string; state?: string; query?: string;
  limit?: number; offset?: number;
}) {
  const db = await getDb();
  if (!db) return { shows: [], total: 0 };

  const conditions = [eq(shows.isActive, true)];

  if (filters.categoryId) conditions.push(eq(shows.categoryId, filters.categoryId));
  if (filters.gradeLevel) {
    conditions.push(sql`(${shows.gradeLevel} = ${filters.gradeLevel} OR ${shows.gradeLevel} = 'all')`);
  }
  if (filters.state) {
    conditions.push(sql`JSON_CONTAINS(${shows.states}, JSON_QUOTE(${filters.state}))`);
  }
  if (filters.query) {
    conditions.push(sql`(${shows.title} LIKE ${`%${filters.query}%`} OR ${shows.description} LIKE ${`%${filters.query}%`})`);
  }

  // We also need to ensure the performer is approved
  const whereClause = and(...conditions);

  const limit = filters.limit || 20;
  const offset = filters.offset || 0;

  const results = await db.select().from(shows)
    .innerJoin(performerProfiles, and(
      eq(shows.performerId, performerProfiles.id),
      eq(performerProfiles.status, "approved")
    ))
    .where(whereClause)
    .orderBy(desc(shows.createdAt))
    .limit(limit)
    .offset(offset);

  const countResult = await db.select({ count: sql<number>`COUNT(*)` }).from(shows)
    .innerJoin(performerProfiles, and(
      eq(shows.performerId, performerProfiles.id),
      eq(performerProfiles.status, "approved")
    ))
    .where(whereClause);

  return {
    shows: results.map(r => ({ ...r.shows, performer: r.performer_profiles })),
    total: countResult[0]?.count ?? 0,
  };
}

// ─── Leads ───────────────────────────────────────────────────────────────────

export async function createLead(data: {
  showId: number; performerId: number; categoryId: number;
  teacherName: string; requesterTitle?: string; schoolName: string; email: string; phone?: string;
  preferredDates?: string; message?: string; city: string; state: string;
  exclusiveExpiresAt: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(leads).values(data);
  return result[0].insertId;
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result[0];
}

/** Get leads for a specific performer (exclusive leads for their shows) */
export async function getExclusiveLeadsForPerformer(performerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leads)
    .where(and(eq(leads.performerId, performerId), eq(leads.status, "exclusive")))
    .orderBy(desc(leads.createdAt));
}

/** Get open leads in a category (available to all performers in that category) */
export async function getOpenLeadsForCategory(categoryId: number, performerId: number) {
  const db = await getDb();
  if (!db) return [];
  // Open leads in the same category, excluding leads the performer already purchased
  return db.select().from(leads)
    .where(and(
      eq(leads.categoryId, categoryId),
      eq(leads.status, "open"),
      ne(leads.performerId, performerId) // exclude own leads they already had exclusive on
    ))
    .orderBy(desc(leads.createdAt));
}

/** Get all leads for a performer (both exclusive to them + open in their categories) */
export async function getAvailableLeadsForPerformer(performerId: number, categoryIds: number[]) {
  const db = await getDb();
  if (!db) return [];

  // Exclusive leads for this performer
  const exclusiveLeads = await db.select().from(leads)
    .where(and(eq(leads.performerId, performerId), eq(leads.status, "exclusive")))
    .orderBy(desc(leads.createdAt));

  // Open leads in performer's categories (exclude already purchased by this performer)
  let openLeads: Lead[] = [];
  if (categoryIds.length > 0) {
    openLeads = await db.select().from(leads)
      .where(and(
        inArray(leads.categoryId, categoryIds),
        eq(leads.status, "open")
      ))
      .orderBy(desc(leads.createdAt));
  }

  return [...exclusiveLeads, ...openLeads];
}

/** Get purchased leads for a performer */
export async function getPurchasedLeadsForPerformer(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const purchases = await db.select().from(leadPurchases)
    .where(eq(leadPurchases.userId, userId))
    .orderBy(desc(leadPurchases.purchasedAt));

  if (purchases.length === 0) return [];

  const leadIds = purchases.map(p => p.leadId);
  const leadRows = await db.select().from(leads).where(inArray(leads.id, leadIds));

  return purchases.map(p => ({
    ...p,
    lead: leadRows.find(l => l.id === p.leadId),
  }));
}

/** Transition expired exclusive leads to open */
export async function transitionExpiredLeads() {
  const db = await getDb();
  if (!db) return 0;
  const now = Date.now();
  const result = await db.update(leads)
    .set({ status: "open" })
    .where(and(
      eq(leads.status, "exclusive"),
      sql`${leads.exclusiveExpiresAt} <= ${now}`
    ));
  return result[0].affectedRows ?? 0;
}

/** Mark lead as purchased (for exclusive leads, only original performer) */
export async function markLeadPurchased(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ status: "purchased" }).where(eq(leads.id, leadId));
}

// ─── Lead Purchases ──────────────────────────────────────────────────────────

export async function createLeadPurchase(data: {
  leadId: number; performerId: number; userId: number; amountCents: number;
  stripePaymentIntentId?: string; stripeStatus?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(leadPurchases).values(data);
  return result[0].insertId;
}

export async function getLeadPurchasesByLeadId(leadId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leadPurchases).where(eq(leadPurchases.leadId, leadId));
}

export async function hasPerformerPurchasedLead(userId: number, leadId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select().from(leadPurchases)
    .where(and(eq(leadPurchases.userId, userId), eq(leadPurchases.leadId, leadId)))
    .limit(1);
  return result.length > 0;
}

// ─── Settings ────────────────────────────────────────────────────────────────

export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result[0]?.value;
}

export async function upsertSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
}

export async function getAllSettings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(settings);
}

// ─── Admin Analytics ─────────────────────────────────────────────────────────

export async function getLeadStats() {
  const db = await getDb();
  if (!db) return { total: 0, exclusive: 0, open: 0, purchased: 0 };
  const result = await db.select({
    total: sql<number>`COUNT(*)`,
    exclusive: sql<number>`SUM(CASE WHEN status = 'exclusive' THEN 1 ELSE 0 END)`,
    open: sql<number>`SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END)`,
    purchased: sql<number>`SUM(CASE WHEN status = 'purchased' THEN 1 ELSE 0 END)`,
  }).from(leads);
  return result[0] ?? { total: 0, exclusive: 0, open: 0, purchased: 0 };
}

export async function getRevenueStats() {
  const db = await getDb();
  if (!db) return { totalRevenue: 0, totalPurchases: 0 };
  const result = await db.select({
    totalRevenue: sql<number>`COALESCE(SUM(amountCents), 0)`,
    totalPurchases: sql<number>`COUNT(*)`,
  }).from(leadPurchases);
  return result[0] ?? { totalRevenue: 0, totalPurchases: 0 };
}

export async function getAllLeadsAdmin(limit = 50, offset = 0, status?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = status ? [eq(leads.status, status as any)] : [];
  return db.select().from(leads)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(leads.createdAt)).limit(limit).offset(offset);
}

export async function getAllLeadsCount(status?: string) {
  const db = await getDb();
  if (!db) return 0;
  const conditions = status ? [eq(leads.status, status as any)] : [];
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(leads)
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  return result[0]?.count ?? 0;
}

// ─── Reviews ────────────────────────────────────────────────────────────────

export async function createReview(data: {
  showId: number; performerId: number;
  reviewerName: string; schoolName: string; reviewerEmail?: string;
  rating: number; title?: string; body?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(reviews).values(data);
  return result[0].insertId;
}

export async function getReviewsByShowId(showId: number, includeAll = false) {
  const db = await getDb();
  if (!db) return [];
  if (includeAll) {
    return db.select().from(reviews).where(eq(reviews.showId, showId)).orderBy(desc(reviews.createdAt));
  }
  return db.select().from(reviews)
    .where(and(eq(reviews.showId, showId), eq(reviews.status, "approved")))
    .orderBy(desc(reviews.createdAt));
}

export async function getReviewsByPerformerId(performerId: number, includeAll = false) {
  const db = await getDb();
  if (!db) return [];
  if (includeAll) {
    return db.select().from(reviews).where(eq(reviews.performerId, performerId)).orderBy(desc(reviews.createdAt));
  }
  return db.select().from(reviews)
    .where(and(eq(reviews.performerId, performerId), eq(reviews.status, "approved")))
    .orderBy(desc(reviews.createdAt));
}

export async function getShowRatingStats(showId: number) {
  const db = await getDb();
  if (!db) return { averageRating: 0, reviewCount: 0 };
  const result = await db.select({
    averageRating: sql<number>`COALESCE(AVG(rating), 0)`,
    reviewCount: sql<number>`COUNT(*)`,
  }).from(reviews)
    .where(and(eq(reviews.showId, showId), eq(reviews.status, "approved")));
  return {
    averageRating: Math.round((result[0]?.averageRating ?? 0) * 10) / 10,
    reviewCount: result[0]?.reviewCount ?? 0,
  };
}

export async function getPerformerRatingStats(performerId: number) {
  const db = await getDb();
  if (!db) return { averageRating: 0, reviewCount: 0 };
  const result = await db.select({
    averageRating: sql<number>`COALESCE(AVG(rating), 0)`,
    reviewCount: sql<number>`COUNT(*)`,
  }).from(reviews)
    .where(and(eq(reviews.performerId, performerId), eq(reviews.status, "approved")));
  return {
    averageRating: Math.round((result[0]?.averageRating ?? 0) * 10) / 10,
    reviewCount: result[0]?.reviewCount ?? 0,
  };
}

/** Get aggregate rating stats for multiple shows at once (for search cards) */
export async function getBulkShowRatingStats(showIds: number[]) {
  const db = await getDb();
  if (!db || showIds.length === 0) return new Map<number, { averageRating: number; reviewCount: number }>();
  const result = await db.select({
    showId: reviews.showId,
    averageRating: sql<number>`COALESCE(AVG(rating), 0)`,
    reviewCount: sql<number>`COUNT(*)`,
  }).from(reviews)
    .where(and(inArray(reviews.showId, showIds), eq(reviews.status, "approved")))
    .groupBy(reviews.showId);

  const map = new Map<number, { averageRating: number; reviewCount: number }>();
  for (const row of result) {
    map.set(row.showId, {
      averageRating: Math.round((row.averageRating ?? 0) * 10) / 10,
      reviewCount: row.reviewCount ?? 0,
    });
  }
  return map;
}

export async function getReviewById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
  return result[0];
}

export async function updateReviewStatus(id: number, status: "approved" | "rejected") {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(reviews).set({ status }).where(eq(reviews.id, id));
}

export async function deleteReview(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(reviews).where(eq(reviews.id, id));
}

export async function getAllReviewsAdmin(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(limit).offset(offset);
}

export async function getAllReviewsCount() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(reviews);
  return result[0]?.count ?? 0;
}

// ─── Lead Notification Helpers ──────────────────────────────────────────────

/** Mark a lead as having notified the exclusive performer */
export async function markLeadNotifiedPerformer(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ notifiedPerformer: true }).where(eq(leads.id, leadId));
}

/** Mark a lead as having notified category performers */
export async function markLeadNotifiedCategory(leadId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(leads).set({ notifiedCategory: true }).where(eq(leads.id, leadId));
}

/** Get all approved performers who have active shows in a given category, excluding a specific performer */
export async function getPerformersInCategory(categoryId: number, excludePerformerId: number) {
  const db = await getDb();
  if (!db) return [];

  // Find all performer IDs with active shows in this category
  const showResults = await db.select({ performerId: shows.performerId })
    .from(shows)
    .where(and(
      eq(shows.categoryId, categoryId),
      eq(shows.isActive, true),
      ne(shows.performerId, excludePerformerId)
    ))
    .groupBy(shows.performerId);

  if (showResults.length === 0) return [];

  const performerIds = showResults.map(r => r.performerId);
  return db.select().from(performerProfiles)
    .where(and(
      inArray(performerProfiles.id, performerIds),
      eq(performerProfiles.status, "approved")
    ));
}

/** Get leads that need exclusive performer notification */
export async function getUnnotifiedExclusiveLeads() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leads)
    .where(and(
      eq(leads.status, "exclusive"),
      eq(leads.notifiedPerformer, false)
    ));
}

/** Get leads that transitioned to open and need category notification */
export async function getUnnotifiedOpenLeads() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(leads)
    .where(and(
      eq(leads.status, "open"),
      eq(leads.notifiedCategory, false)
    ));
}

/** Transition expired exclusive leads to open and return the transitioned lead IDs */
export async function transitionExpiredLeadsWithIds(): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];
  const now = Date.now();

  // First, find the leads that will be transitioned
  const expiredLeads = await db.select({ id: leads.id }).from(leads)
    .where(and(
      eq(leads.status, "exclusive"),
      sql`${leads.exclusiveExpiresAt} <= ${now}`
    ));

  if (expiredLeads.length === 0) return [];

  const ids = expiredLeads.map(l => l.id);

  // Transition them
  await db.update(leads)
    .set({ status: "open" })
    .where(inArray(leads.id, ids));

  return ids;
}

// ─── Email List Exports (Admin) ─────────────────────────────────────────────

/** Get all unique performer emails with profile info for marketing */
export async function getPerformerEmailList() {
  const db = await getDb();
  if (!db) return [];
  const results = await db.select({
    id: performerProfiles.id,
    businessName: performerProfiles.businessName,
    contactName: performerProfiles.contactName,
    contactEmail: performerProfiles.contactEmail,
    contactPhone: performerProfiles.contactPhone,
    status: performerProfiles.status,
    createdAt: performerProfiles.createdAt,
  }).from(performerProfiles).orderBy(desc(performerProfiles.createdAt));
  return results;
}

/** Get all unique school/teacher emails from lead submissions for marketing */
export async function getSchoolEmailList() {
  const db = await getDb();
  if (!db) return [];
  const results = await db.select({
    id: leads.id,
    teacherName: leads.teacherName,
    requesterTitle: leads.requesterTitle,
    schoolName: leads.schoolName,
    email: leads.email,
    phone: leads.phone,
    city: leads.city,
    state: leads.state,
    createdAt: leads.createdAt,
  }).from(leads).orderBy(desc(leads.createdAt));
  return results;
}

// ─── Admin User Management ──────────────────────────────────────────────────

/** Get all users with their roles */
export async function getAllUsers(limit = 50, offset = 0, search?: string) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (search) {
    conditions.push(
      sql`(${users.name} LIKE ${`%${search}%`} OR ${users.email} LIKE ${`%${search}%`})`
    );
  }
  return db.select().from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(users.lastSignedIn))
    .limit(limit)
    .offset(offset);
}

/** Get total user count */
export async function getUserCount(search?: string) {
  const db = await getDb();
  if (!db) return 0;
  const conditions = [];
  if (search) {
    conditions.push(
      sql`(${users.name} LIKE ${`%${search}%`} OR ${users.email} LIKE ${`%${search}%`})`
    );
  }
  const result = await db.select({ count: sql<number>`count(*)` }).from(users)
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  return result[0]?.count ?? 0;
}

/** Update a user's role */
export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

/** Get user by ID */
export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}


// ─── Email Verifications ─────────────────────────────────────────────────────

/**
 * Generate a 6-digit verification code
 */
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Create or update a verification code for an email
 * Returns the generated code
 */
export async function createVerificationCode(email: string): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");

  const code = generateVerificationCode();
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes from now

  // Delete any existing unverified codes for this email
  await db.delete(emailVerifications).where(
    and(
      eq(emailVerifications.email, email),
      eq(emailVerifications.verified, false)
    )
  );

  // Insert new code
  await db.insert(emailVerifications).values({
    email,
    code,
    expiresAt,
    verified: false,
    attempts: 0,
  });

  return code;
}

/**
 * Verify a code for an email
 * Returns true if valid, false if expired, invalid, or too many attempts
 */
export async function verifyEmailCode(email: string, code: string): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");

  const result = await db.select().from(emailVerifications).where(
    and(
      eq(emailVerifications.email, email),
      eq(emailVerifications.code, code),
      eq(emailVerifications.verified, false)
    )
  ).limit(1);

  if (result.length === 0) {
    // Code not found or already verified - increment attempts on any matching email record
    const anyRecord = await db.select().from(emailVerifications).where(
      and(
        eq(emailVerifications.email, email),
        eq(emailVerifications.verified, false)
      )
    ).limit(1);
    if (anyRecord.length > 0) {
      await db.update(emailVerifications).set({
        attempts: anyRecord[0].attempts + 1,
      }).where(eq(emailVerifications.id, anyRecord[0].id));
    }
    return false;
  }

  const record = result[0];

  // Check if expired
  if (record.expiresAt < Date.now()) {
    return false;
  }

  // Check if too many attempts (max 5)
  if (record.attempts >= 5) {
    return false;
  }

  // Mark as verified
  await db.update(emailVerifications).set({
    verified: true,
  }).where(eq(emailVerifications.id, record.id));

  return true;
}

/**
 * Check if an email has been verified
 */
export async function isEmailVerified(email: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db.select().from(emailVerifications).where(
    and(
      eq(emailVerifications.email, email),
      eq(emailVerifications.verified, true)
    )
  ).limit(1);

  return result.length > 0;
}

/**
 * Clean up expired verification codes
 */
export async function cleanupExpiredVerificationCodes(): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.delete(emailVerifications).where(
    and(
      eq(emailVerifications.verified, false),
      sql`${emailVerifications.expiresAt} < ${Date.now()}`
    )
  );
}


// ─── Payment Tokens ──────────────────────────────────────────────────────────

/**
 * Create a unique payment token for a lead purchase
 */
export async function createPaymentToken(
  leadId: number,
  performerId: number,
  performerEmail: string,
  priceCents: number,
  isExclusive: boolean,
  expiresInMs: number = 72 * 60 * 60 * 1000 // 72 hours default
): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + expiresInMs;
  
  await db.insert(paymentTokens).values({
    token,
    leadId,
    performerId,
    performerEmail,
    priceCents,
    isExclusive,
    expiresAt,
  });
  
  return token;
}

/**
 * Validate and retrieve a payment token
 */
export async function getPaymentToken(token: string): Promise<PaymentToken | null> {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(paymentTokens)
    .where(
      and(
        eq(paymentTokens.token, token),
        eq(paymentTokens.used, false),
        sql`${paymentTokens.expiresAt} > ${Date.now()}`
      )
    )
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

/**
 * Mark a payment token as used (one-time use)
 */
export async function markPaymentTokenUsed(token: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(paymentTokens)
    .set({ used: true })
    .where(eq(paymentTokens.token, token));
}


/**
 * Mark open leads as "expired" if they have been open for more than 10 days.
 * Returns the count of expired leads.
 */
export async function expireOldOpenLeads(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const TEN_DAYS_SECONDS = 10 * 24 * 60 * 60; // 10 days in seconds

  // Find leads that are "open" and were created more than 10 days ago
  // Using UNIX_TIMESTAMP for TiDB compatibility
  const oldOpenLeads = await db.select({ id: leads.id }).from(leads)
    .where(and(
      eq(leads.status, "open"),
      sql`UNIX_TIMESTAMP(NOW()) - UNIX_TIMESTAMP(${leads.createdAt}) > ${TEN_DAYS_SECONDS}`
    ));

  if (oldOpenLeads.length === 0) return 0;

  const ids = oldOpenLeads.map(l => l.id);

  // Mark them as expired
  await db.update(leads)
    .set({ status: "expired" })
    .where(inArray(leads.id, ids));

  return ids.length;
}


/**
 * Get archived leads for a performer (expired and purchased leads)
 * Returns leads that are either expired or purchased, sorted by creation date (newest first)
 */
export async function getArchivedLeadsForPerformer(performerId: number): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];

  // Get all expired leads in performer's categories
  const expiredLeads = await db.select({
    id: leads.id,
    showId: leads.showId,
    city: leads.city,
    state: leads.state,
    message: leads.message,
    status: leads.status,
    createdAt: leads.createdAt,
    teacherName: leads.teacherName,
    requesterTitle: leads.requesterTitle,
    schoolName: leads.schoolName,
    email: leads.email,
    phone: leads.phone,
  }).from(leads)
    .where(eq(leads.status, "expired"))
    .orderBy(desc(leads.createdAt));

  // Get purchased leads for this performer
  const purchasedLeads = await db.select({
    id: leads.id,
    showId: leads.showId,
    city: leads.city,
    state: leads.state,
    message: leads.message,
    status: leads.status,
    createdAt: leads.createdAt,
    teacherName: leads.teacherName,
    requesterTitle: leads.requesterTitle,
    schoolName: leads.schoolName,
    email: leads.email,
    phone: leads.phone,
  }).from(leads)
    .innerJoin(leadPurchases, eq(leadPurchases.leadId, leads.id))
    .where(and(
      eq(leads.status, "purchased"),
      eq(leadPurchases.performerId, performerId)
    ))
    .orderBy(desc(leads.createdAt));

  // Combine and sort by creation date
  const combined = [...expiredLeads, ...purchasedLeads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return combined;
}
