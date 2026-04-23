import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, bigint, json, longtext, primaryKey } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Categories ──────────────────────────────────────────────────────────────
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;

// ─── Performer Profiles ──────────────────────────────────────────────────────
export const performerProfiles = mysqlTable("performer_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  businessName: varchar("businessName", { length: 255 }).notNull(),
  contactName: varchar("contactName", { length: 255 }).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 30 }),
  bio: text("bio"),
  website: varchar("website", { length: 500 }),
  photoUrl: text("photoUrl"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  rejectionReason: text("rejectionReason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PerformerProfile = typeof performerProfiles.$inferSelect;
export type InsertPerformerProfile = typeof performerProfiles.$inferInsert;

// ─── Shows ───────────────────────────────────────────────────────────────────
export const shows = mysqlTable("shows", {
  id: int("id").autoincrement().primaryKey(),
  performerId: int("performerId").notNull(), // references performerProfiles.id
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 300 }).notNull().unique(),
  description: text("description"),
  categoryId: int("categoryId").notNull(), // references categories.id
  gradeLevel: mysqlEnum("gradeLevel", ["pre-k", "k-5", "middle", "high", "all"]).default("all").notNull(),
  states: json("states").$type<string[]>(), // list of US states the performer covers
  travelRadius: int("travelRadius"), // in miles
  setupRequirements: text("setupRequirements"),
  duration: varchar("duration", { length: 100 }), // e.g. "45 minutes"
  youtubeVideoUrl: varchar("youtubeVideoUrl", { length: 500 }),
  featuredImageUrl: text("featuredImageUrl"), // featured image for carousel and show detail
  photoUrls: json("photoUrls").$type<string[]>(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Show = typeof shows.$inferSelect;
export type InsertShow = typeof shows.$inferInsert;

// ─── Leads ───────────────────────────────────────────────────────────────────
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  showId: int("showId").notNull(), // references shows.id
  performerId: int("performerId").notNull(), // original performer (from the show)
  categoryId: int("categoryId").notNull(), // for category-based redistribution

  // School / teacher info (hidden until purchased)
  teacherName: varchar("teacherName", { length: 255 }).notNull(),
  requesterTitle: varchar("requesterTitle", { length: 255 }), // e.g. "Principal", "Teacher", "PTA Chair"
  schoolName: varchar("schoolName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 30 }),
  preferredDates: text("preferredDates"),
  message: text("message"),

  // Public preview fields (visible before purchase)
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 50 }).notNull(),

  // Lifecycle
  status: mysqlEnum("status", ["exclusive", "open", "purchased", "expired"]).default("exclusive").notNull(),
  exclusivePrice: int("exclusivePrice").default(1000).notNull(), // in cents ($10.00)
  openPrice: int("openPrice").default(500).notNull(), // in cents ($5.00)
  exclusiveExpiresAt: bigint("exclusiveExpiresAt", { mode: "number" }).notNull(), // UTC ms timestamp
  notifiedPerformer: boolean("notifiedPerformer").default(false).notNull(),
  notifiedCategory: boolean("notifiedCategory").default(false).notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;

// ─── Lead Purchases ──────────────────────────────────────────────────────────
export const leadPurchases = mysqlTable("lead_purchases", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(), // references leads.id
  performerId: int("performerId").notNull(), // references performerProfiles.id
  userId: int("userId").notNull(), // references users.id
  amountCents: int("amountCents").notNull(), // price paid in cents
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripeStatus: varchar("stripeStatus", { length: 50 }),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type LeadPurchase = typeof leadPurchases.$inferSelect;

// ─── Settings (admin-configurable) ───────────────────────────────────────────
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("settingKey", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;

// ─── Reviews ────────────────────────────────────────────────────────────────
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  showId: int("showId").notNull(), // references shows.id
  performerId: int("performerId").notNull(), // references performerProfiles.id (denormalized for queries)

  // Reviewer info (school/teacher — no auth required)
  reviewerName: varchar("reviewerName", { length: 255 }).notNull(),
  schoolName: varchar("schoolName", { length: 255 }).notNull(),
  reviewerEmail: varchar("reviewerEmail", { length: 320 }),

  // Review content
  rating: int("rating").notNull(), // 1-5 stars
  title: varchar("title", { length: 255 }),
  body: text("body"),

  // Moderation
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;

// ─── Email Verifications ───────────────────────────────────────────────────
export const emailVerifications = mysqlTable("email_verifications", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: bigint("expiresAt", { mode: "number" }).notNull(), // UTC ms timestamp
  verified: boolean("verified").default(false).notNull(),
  attempts: int("attempts").default(0).notNull(), // track failed attempts
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailVerification = typeof emailVerifications.$inferSelect;


// ─── Payment Tokens (for email checkout links) ──────────────────────────────
export const paymentTokens = mysqlTable("payment_tokens", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 64 }).notNull().unique(), // random token
  leadId: int("leadId").notNull(), // references leads.id
  performerId: int("performerId").notNull(), // references performerProfiles.id
  performerEmail: varchar("performerEmail", { length: 320 }).notNull(), // for email lookup
  priceCents: int("priceCents").notNull(), // $10 or $5 in cents
  isExclusive: boolean("isExclusive").notNull(), // true if $10, false if $5
  used: boolean("used").default(false).notNull(), // one-time use
  expiresAt: bigint("expiresAt", { mode: "number" }).notNull(), // UTC ms timestamp
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaymentToken = typeof paymentTokens.$inferSelect;
export type InsertPaymentToken = typeof paymentTokens.$inferInsert;

// ─── Blog Posts ────────────────────────────────────────────────────────────────
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 300 }).notNull().unique(),
  content: longtext("content").notNull(), // markdown content
  excerpt: text("excerpt"), // short preview
  featuredImageUrl: text("featuredImageUrl"),
  authorId: int("authorId").notNull(), // references users.id (admin)
  published: boolean("published").default(false).notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ─── Blog Categories ───────────────────────────────────────────────────────────
export const blogCategories = mysqlTable("blog_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BlogCategory = typeof blogCategories.$inferSelect;
export type InsertBlogCategory = typeof blogCategories.$inferInsert;

// ─── Blog Post Categories (junction table) ─────────────────────────────────────
export const blogPostCategories = mysqlTable("blog_post_categories", {
  postId: int("postId").notNull(), // references blog_posts.id
  categoryId: int("categoryId").notNull(), // references blog_categories.id
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.postId, table.categoryId] }),
}));

export type BlogPostCategory = typeof blogPostCategories.$inferSelect;

// ─── Blog Tags ─────────────────────────────────────────────────────────────────
export const blogTags = mysqlTable("blog_tags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BlogTag = typeof blogTags.$inferSelect;
export type InsertBlogTag = typeof blogTags.$inferInsert;

// ─── Blog Post Tags (junction table) ────────────────────────────────────────────
export const blogPostTags = mysqlTable("blog_post_tags", {
  postId: int("postId").notNull(), // references blog_posts.id
  tagId: int("tagId").notNull(), // references blog_tags.id
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.postId, table.tagId] }),
}));

export type BlogPostTag = typeof blogPostTags.$inferSelect;


// ─── Data Subject Requests (GDPR/CCPA) ──────────────────────────────────────
export const dataSubjectRequests = mysqlTable("data_subject_requests", {
  id: int("id").autoincrement().primaryKey(),
  requestType: mysqlEnum("requestType", ["access", "deletion"]).notNull(), // Type of request
  requestorName: varchar("requestorName", { length: 255 }).notNull(),
  requestorEmail: varchar("requestorEmail", { length: 320 }).notNull(),
  requestorPhone: varchar("requestorPhone", { length: 30 }),
  
  // Request details
  jurisdiction: mysqlEnum("jurisdiction", ["gdpr", "ccpa", "other"]).notNull(), // Which regulation
  reason: text("reason"), // Optional reason for request
  
  // Verification
  verificationToken: varchar("verificationToken", { length: 64 }).notNull().unique(), // For email verification
  verificationTokenExpiresAt: bigint("verificationTokenExpiresAt", { mode: "number" }).notNull(), // UTC ms
  isVerified: boolean("isVerified").default(false).notNull(),
  verifiedAt: timestamp("verifiedAt"),
  
  // Processing
  status: mysqlEnum("status", ["pending", "verified", "processing", "completed", "rejected"]).default("pending").notNull(),
  processingNotes: text("processingNotes"),
  completedAt: timestamp("completedAt"),
  
  // Audit trail
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DataSubjectRequest = typeof dataSubjectRequests.$inferSelect;
export type InsertDataSubjectRequest = typeof dataSubjectRequests.$inferInsert;


// ─── Contact Submissions ─────────────────────────────────────────────────────
export const contactSubmissions = mysqlTable("contact_submissions", {
  id: int("id").autoincrement().primaryKey(),
  
  // Submitter info
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 30 }),
  
  // Submission details
  subject: varchar("subject", { length: 255 }).notNull(),
  message: longtext("message").notNull(),
  userType: mysqlEnum("userType", ["school", "performer", "other"]).notNull(),
  
  // Status tracking
  status: mysqlEnum("status", ["new", "read", "responded", "archived"]).default("new").notNull(),
  adminNotes: text("adminNotes"),
  
  // Metadata
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;
