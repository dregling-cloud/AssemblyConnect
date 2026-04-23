import { COOKIE_NAME } from "@shared/const";
import { EXCLUSIVE_WINDOW_MS, DEFAULT_EXCLUSIVE_PRICE_CENTS, DEFAULT_OPEN_PRICE_CENTS } from "@shared/types";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { notifyOwner } from "./_core/notification";
import * as db from "./db";
import * as blogDb from "./blog";
import * as dsrDb from "./dataSubjectRequests";
import * as contactDb from "./contact";
import { sendDataSubjectRequestVerificationEmail, sendContactReplyEmail } from "./emailService";

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    requestRecovery: publicProcedure.input(z.object({
      email: z.string().email().max(320),
    })).mutation(async ({ input }) => {
      const code = await db.createVerificationCode(input.email);
      const profiles = await db.getAllPerformerProfiles();
      const performer = profiles.find(p => p.contactEmail === input.email);
      const { sendAccountRecoveryEmail } = await import("./emailService");
      sendAccountRecoveryEmail(input.email, code, performer?.businessName).catch((err: unknown) => {
        console.error("[Recovery] Failed to send recovery email:", err);
      });
      return { success: true, message: "Recovery code sent to your email" };
    }),

    verifyRecovery: publicProcedure.input(z.object({
      email: z.string().email().max(320),
      code: z.string().length(6),
    })).mutation(async ({ input }) => {
      const isValid = await db.verifyEmailCode(input.email, input.code);
      if (!isValid) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired recovery code" });
      }
      return { success: true, message: "Account recovery verified. Please sign in with your email." };
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return db.getAllCategories();
    }),
  }),

  // ─── Shows (Public) ──────────────────────────────────────────────────
  shows: router({
    search: publicProcedure.input(z.object({
      categoryId: z.number().optional(),
      gradeLevel: z.string().optional(),
      state: z.string().optional(),
      query: z.string().optional(),
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
    })).query(async ({ input }) => {
      return db.searchShows(input);
    }),

    getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ input }) => {
      const show = await db.getShowBySlug(input.slug);
      if (!show) throw new TRPCError({ code: "NOT_FOUND", message: "Show not found" });
      const performer = await db.getPerformerProfileById(show.performerId);
      const category = await db.getCategoryById(show.categoryId);
      return { ...show, performer, category };
    }),

    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const show = await db.getShowById(input.id);
      if (!show) throw new TRPCError({ code: "NOT_FOUND", message: "Show not found" });
      const performer = await db.getPerformerProfileById(show.performerId);
      const category = await db.getCategoryById(show.categoryId);
      return { ...show, performer, category };
    }),
  }),

  // ─── Admin-Only Performer Profile ────────────────────────────────────
  performerAdmin: router({
    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const profile = await db.getPerformerProfileById(input.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Performer not found" });
      }
      const shows = await db.getShowsByPerformerId(profile.id);
      const activeShows = shows.filter((s: any) => s.isActive);
      const ratingStats = await db.getPerformerRatingStats(profile.id);

      // Get per-show rating stats
      const showIds = activeShows.map((s: any) => s.id);
      const showRatings = await db.getBulkShowRatingStats(showIds);
      const showRatingsObj: Record<number, { averageRating: number; reviewCount: number }> = {};
      Array.from(showRatings.entries()).forEach(([key, val]) => {
        showRatingsObj[key] = val;
      });

      // Get categories for shows
      const categoryIds = Array.from(new Set(activeShows.map((s: any) => s.categoryId)));
      const categories: Record<number, string> = {};
      for (const cid of categoryIds) {
        const cat = await db.getCategoryById(cid);
        if (cat) categories[cid] = cat.name;
      }

      return {
        profile: {
          id: profile.id,
          businessName: profile.businessName,
          contactName: profile.contactName,
          contactEmail: profile.contactEmail,
          contactPhone: profile.contactPhone,
          bio: profile.bio,
          photoUrl: profile.photoUrl,
          website: profile.website,
          status: profile.status,
          rejectionReason: profile.rejectionReason,
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt,
        },
        shows: activeShows.map((s: any) => ({
          id: s.id,
          title: s.title,
          slug: s.slug,
          description: s.description,
          gradeLevel: s.gradeLevel,
          duration: s.duration,
          photoUrls: s.photoUrls,
          categoryId: s.categoryId,
          categoryName: categories[s.categoryId] ?? "Other",
          rating: showRatingsObj[s.id] ?? { averageRating: 0, reviewCount: 0 },
        })),
        ratingStats,
      };
    }),
  }),

  // ─── Performer Profile (Authenticated) ─────────────────────────────
  performer: router({
    sendVerificationCode: protectedProcedure.input(z.object({
      email: z.string().email().max(320),
    })).mutation(async ({ ctx, input }) => {
      const isVerified = await db.isEmailVerified(input.email);
      if (isVerified) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This email is already verified" });
      }
      const code = await db.createVerificationCode(input.email);
      const { sendVerificationCodeEmail } = await import("./emailService");
      sendVerificationCodeEmail(input.email, code).catch((err: unknown) => {
        console.error("[Registration] Failed to send verification code email:", err);
      });
      return { success: true, message: "Verification code sent to your email" };
    }),

    verifyEmail: protectedProcedure.input(z.object({
      email: z.string().email().max(320),
      code: z.string().length(6),
    })).mutation(async ({ ctx, input }) => {
      const isValid = await db.verifyEmailCode(input.email, input.code);
      if (!isValid) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired verification code" });
      }
      return { success: true, message: "Email verified successfully" };
    }),

    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      return db.getPerformerProfileByUserId(ctx.user.id);
    }),

    /** Get onboarding status for the current performer */
    onboardingStatus: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) {
        return {
          hasProfile: false,
          profileComplete: false,
          isApproved: false,
          hasShows: false,
          hasPhoto: false,
          hasBio: false,
          showCount: 0,
        };
      }
      const myShows = await db.getShowsByPerformerId(profile.id);
      return {
        hasProfile: true,
        profileComplete: !!(profile.businessName && profile.contactName && profile.contactEmail && profile.bio && profile.photoUrl),
        isApproved: profile.status === "approved",
        isPending: profile.status === "pending",
        isRejected: profile.status === "rejected",
        rejectionReason: profile.rejectionReason,
        hasShows: myShows.length > 0,
        hasPhoto: !!profile.photoUrl,
        hasBio: !!(profile.bio && profile.bio.length > 10),
        showCount: myShows.length,
      };
    }),

    createProfile: protectedProcedure.input(z.object({
      businessName: z.string().min(1).max(255),
      contactName: z.string().min(1).max(255),
      contactEmail: z.string().email().max(320),
      contactPhone: z.string().max(30).optional(),
      bio: z.string().max(5000).optional(),
      website: z.string().url().max(500).optional().or(z.literal("")),
      photoUrl: z.string().max(2000).optional(),
      origin: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const existing = await db.getPerformerProfileByUserId(ctx.user.id);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "Profile already exists" });
      
      // Verify email was verified
      const isEmailVerified = await db.isEmailVerified(input.contactEmail);
      if (!isEmailVerified) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Please verify your email address first" });
      }
      
      const { origin, ...profileData } = input;
      const id = await db.createPerformerProfile({ ...profileData, userId: ctx.user.id });
      // Send welcome email to performer
      const { sendWelcomeEmail, sendNewPerformerAdminAlert } = await import("./emailService");
      sendWelcomeEmail(id, origin).catch((err: unknown) => {
        console.error("[Registration] Failed to send welcome email:", err);
      });
      // Notify admin of new registration
      sendNewPerformerAdminAlert(id).catch((err: unknown) => {
        console.error("[Registration] Failed to send admin alert:", err);
      });
      return { id };
    }),

    updateProfile: protectedProcedure.input(z.object({
      businessName: z.string().min(1).max(255).optional(),
      contactName: z.string().min(1).max(255).optional(),
      contactEmail: z.string().email().max(320).optional(),
      contactPhone: z.string().max(30).optional(),
      bio: z.string().max(5000).optional(),
      website: z.string().url().max(500).optional().or(z.literal("")),
      photoUrl: z.string().max(2000).optional(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
      await db.updatePerformerProfile(profile.id, input);
      return { success: true };
    }),

    // ─── Show Management ─────────────────────────────────────────────
    myShows: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) return [];
      return db.getShowsByPerformerId(profile.id);
    }),

    createShow: protectedProcedure.input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().max(10000).optional(),
      categoryId: z.number(),
      gradeLevel: z.enum(["pre-k", "k-5", "middle", "high", "all"]).default("all"),
      states: z.array(z.string()).optional(),
      travelRadius: z.number().min(0).max(5000).optional(),
      setupRequirements: z.string().max(2000).optional(),
      duration: z.string().max(100).optional(),
      youtubeVideoUrl: z.string().max(500).optional().or(z.literal("")),
      featuredImageUrl: z.string().max(2000).optional(),
      photoUrls: z.array(z.string()).optional(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Create a performer profile first" });
      if (profile.status !== "approved") throw new TRPCError({ code: "FORBIDDEN", message: "Your profile must be approved before listing shows" });

      const baseSlug = slugify(input.title);
      const slug = `${baseSlug}-${Date.now().toString(36)}`;

      const id = await db.createShow({ ...input, performerId: profile.id, slug });
      return { id, slug };
    }),

    updateShow: protectedProcedure.input(z.object({
      id: z.number(),
      title: z.string().min(1).max(255).optional(),
      description: z.string().max(10000).optional(),
      categoryId: z.number().optional(),
      gradeLevel: z.enum(["pre-k", "k-5", "middle", "high", "all"]).optional(),
      states: z.array(z.string()).optional(),
      travelRadius: z.number().min(0).max(5000).optional(),
      setupRequirements: z.string().max(2000).optional(),
      duration: z.string().max(100).optional(),
      youtubeVideoUrl: z.string().max(500).optional().or(z.literal("")),
      featuredImageUrl: z.string().max(2000).optional(),
      photoUrls: z.array(z.string()).optional(),
      isActive: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN" });
      const show = await db.getShowById(input.id);
      if (!show || show.performerId !== profile.id) throw new TRPCError({ code: "FORBIDDEN" });
      const { id, ...updateData } = input;
      if (updateData.title) {
        (updateData as any).slug = `${slugify(updateData.title)}-${Date.now().toString(36)}`;
      }
      await db.updateShow(id, updateData);
      return { success: true };
    }),

    // ─── Leads for Performer ─────────────────────────────────────────
    myLeads: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) return { exclusive: [], open: [], purchased: [] };

      // Get category IDs from performer's shows
      const myShows = await db.getShowsByPerformerId(profile.id);
      const categoryIds = Array.from(new Set(myShows.map(s => s.categoryId)));

      // Run transition check for expired exclusive leads
      await db.transitionExpiredLeads();

      const available = await db.getAvailableLeadsForPerformer(profile.id, categoryIds);
      const purchased = await db.getPurchasedLeadsForPerformer(ctx.user.id);

      // Get show titles for leads
      const showIds = Array.from(new Set([...available.map(l => l.showId), ...purchased.map(p => p.lead?.showId).filter(Boolean) as number[]]));
      const showMap = new Map<number, string>();
      for (const sid of showIds) {
        const s = await db.getShowById(sid);
        if (s) showMap.set(sid, s.title);
      }

      // Get purchased lead IDs for this user
      const purchasedLeadIds = new Set(purchased.map(p => p.leadId));

      const exclusive = available
        .filter(l => l.status === "exclusive" && !purchasedLeadIds.has(l.id))
        .map(l => ({
          id: l.id, showTitle: showMap.get(l.showId) ?? "Unknown", city: l.city, state: l.state,
          message: l.message, price: l.exclusivePrice, status: l.status as string,
          expiresAt: l.exclusiveExpiresAt, createdAt: l.createdAt,
        }));

      const open = available
        .filter(l => l.status === "open" && !purchasedLeadIds.has(l.id))
        .map(l => ({
          id: l.id, showTitle: showMap.get(l.showId) ?? "Unknown", city: l.city, state: l.state,
          message: l.message, price: l.openPrice, status: l.status as string,
          expiresAt: l.exclusiveExpiresAt, createdAt: l.createdAt,
        }));

      const purchasedMapped = purchased.map(p => ({
        id: p.leadId, showTitle: showMap.get(p.lead?.showId ?? 0) ?? "Unknown",
        city: p.lead?.city ?? "", state: p.lead?.state ?? "",
        teacherName: p.lead?.teacherName ?? "", requesterTitle: p.lead?.requesterTitle ?? "",
        schoolName: p.lead?.schoolName ?? "",
        email: p.lead?.email ?? "", phone: p.lead?.phone ?? "",
        preferredDates: p.lead?.preferredDates ?? "", message: p.lead?.message ?? "",
        amountPaid: p.amountCents, purchasedAt: p.purchasedAt,
      }));

      return { exclusive, open, purchased: purchasedMapped };
    }),

    archivedLeads: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) return [];

      const archived = await db.getArchivedLeadsForPerformer(profile.id);

      // Get show titles for leads
      const showIds = Array.from(new Set(archived.map(l => l.showId)));
      const showMap = new Map<number, string>();
      for (const sid of showIds) {
        const s = await db.getShowById(sid);
        if (s) showMap.set(sid, s.title);
      }

      return archived.map(l => ({
        id: l.id,
        showTitle: showMap.get(l.showId) ?? "Unknown",
        city: l.city,
        state: l.state,
        teacherName: l.teacherName,
        requesterTitle: l.requesterTitle,
        schoolName: l.schoolName,
        email: l.email,
        phone: l.phone,
        message: l.message,
        status: l.status,
        createdAt: l.createdAt,
      }));
    }),

    purchaseLead: protectedProcedure.input(z.object({
      leadId: z.number(),
      origin: z.string(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Create a performer profile first" });

      // Check if already purchased
      const alreadyPurchased = await db.hasPerformerPurchasedLead(ctx.user.id, input.leadId);
      if (alreadyPurchased) throw new TRPCError({ code: "CONFLICT", message: "You already purchased this lead" });

      const lead = await db.getLeadById(input.leadId);
      if (!lead) throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });

      // Run transition check
      await db.transitionExpiredLeads();
      const freshLead = await db.getLeadById(input.leadId);
      if (!freshLead) throw new TRPCError({ code: "NOT_FOUND" });

      let price: number;
      if (freshLead.status === "exclusive") {
        if (freshLead.performerId !== profile.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "This lead is exclusively available to another performer" });
        }
        price = freshLead.exclusivePrice;
      } else if (freshLead.status === "open") {
        price = freshLead.openPrice;
      } else {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This lead is not available for purchase" });
      }

      // Get show title for checkout description
      const show = await db.getShowById(freshLead.showId);

      // Create Stripe checkout session
      const { createLeadCheckoutSession } = await import("./stripe");
      const session = await createLeadCheckoutSession({
        leadId: input.leadId,
        userId: ctx.user.id,
        performerId: profile.id,
        userEmail: profile.contactEmail,
        userName: profile.contactName,
        showTitle: show?.title ?? "Assembly Show",
        city: freshLead.city,
        state: freshLead.state,
        priceCents: price,
        origin: input.origin,
      });

      return {
        checkoutUrl: session.url,
        price,
      };
    }),
  }),

  // ─── Photo Upload ──────────────────────────────────────────────────
  upload: router({
    showPhoto: protectedProcedure.input(z.object({
      showId: z.number(),
      fileName: z.string(),
      fileData: z.string(), // base64 encoded
      contentType: z.string(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Create a performer profile first" });
      const show = await db.getShowById(input.showId);
      if (!show || show.performerId !== profile.id) throw new TRPCError({ code: "FORBIDDEN", message: "You can only upload photos to your own shows" });

      const { storagePut } = await import("./storage");
      const ext = input.fileName.split(".").pop() || "jpg";
      const key = `shows/${show.id}/photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const buffer = Buffer.from(input.fileData, "base64");
      const { url } = await storagePut(key, buffer, input.contentType);

      // Append to show's photoUrls
      const currentPhotos = (show.photoUrls as string[] | null) ?? [];
      const updatedPhotos = [...currentPhotos, url];
      await db.updateShow(show.id, { photoUrls: updatedPhotos });

      return { url, photoUrls: updatedPhotos };
    }),

    uploadFeaturedImage: protectedProcedure.input(z.object({
      showId: z.number(),
      fileName: z.string(),
      fileData: z.string(),
      contentType: z.string(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Create a performer profile first" });
      const show = await db.getShowById(input.showId);
      if (!show || show.performerId !== profile.id) throw new TRPCError({ code: "FORBIDDEN", message: "You can only upload images to your own shows" });

      const { storagePut } = await import("./storage");
      const ext = input.fileName.split(".").pop() || "jpg";
      const key = `shows/${show.id}/featured-${Date.now()}.${ext}`;
      const buffer = Buffer.from(input.fileData, "base64");
      const { url } = await storagePut(key, buffer, input.contentType);

      await db.updateShow(show.id, { featuredImageUrl: url });
      return { url };
    }),

    deleteFeaturedImage: protectedProcedure.input(z.object({
      showId: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN" });
      const show = await db.getShowById(input.showId);
      if (!show || show.performerId !== profile.id) throw new TRPCError({ code: "FORBIDDEN" });
      await db.updateShow(input.showId, { featuredImageUrl: undefined });
      return { success: true };
    }),

    uploadShowImage: protectedProcedure.input(z.object({
      showId: z.number(),
      imageUrl: z.string().max(2000),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN" });
      const show = await db.getShowById(input.showId);
      if (!show || show.performerId !== profile.id) throw new TRPCError({ code: "FORBIDDEN" });

      const currentPhotos = (show.photoUrls as string[] | null) ?? [];
      const updatedPhotos = currentPhotos.filter(u => u !== input.imageUrl);
      await db.updateShow(show.id, { photoUrls: updatedPhotos });

      return { photoUrls: updatedPhotos };
    }),

    profilePhoto: protectedProcedure.input(z.object({
      fileName: z.string(),
      fileData: z.string(), // base64 encoded
      contentType: z.string(),
    })).mutation(async ({ ctx, input }) => {
      const profile = await db.getPerformerProfileByUserId(ctx.user.id);
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Create a performer profile first" });

      const { storagePut } = await import("./storage");
      const ext = input.fileName.split(".").pop() || "jpg";
      const key = `performers/${profile.id}/profile-${Date.now()}.${ext}`;
      const buffer = Buffer.from(input.fileData, "base64");
      const { url } = await storagePut(key, buffer, input.contentType);

      await db.updatePerformerProfile(profile.id, { photoUrl: url });

      return { url };
    }),
  }),

  // ─── Reviews (Public) ──────────────────────────────────────────────
  reviews: router({
    submit: publicProcedure.input(z.object({
      showId: z.number(),
      reviewerName: z.string().min(1).max(255),
      schoolName: z.string().min(1).max(255),
      reviewerEmail: z.string().email().max(320).optional().or(z.literal("")),
      rating: z.number().min(1).max(5),
      title: z.string().max(255).optional(),
      body: z.string().max(5000).optional(),
    })).mutation(async ({ input }) => {
      const show = await db.getShowById(input.showId);
      if (!show) throw new TRPCError({ code: "NOT_FOUND", message: "Show not found" });

      const reviewId = await db.createReview({
        showId: input.showId,
        performerId: show.performerId,
        reviewerName: input.reviewerName,
        schoolName: input.schoolName,
        reviewerEmail: input.reviewerEmail || undefined,
        rating: input.rating,
        title: input.title,
        body: input.body,
      });

      // Notify admin of new review
      notifyOwner({
        title: "New Review Submitted",
        content: `A ${input.rating}-star review for "${show.title}" from ${input.reviewerName} at ${input.schoolName}. Review ID: ${reviewId}. Pending moderation.`,
      }).catch(() => {});

      return { success: true, reviewId };
    }),

    getByShow: publicProcedure.input(z.object({
      showId: z.number(),
    })).query(async ({ input }) => {
      const [reviewsList, stats] = await Promise.all([
        db.getReviewsByShowId(input.showId),
        db.getShowRatingStats(input.showId),
      ]);
      return { reviews: reviewsList, ...stats };
    }),

    getByPerformer: publicProcedure.input(z.object({
      performerId: z.number(),
    })).query(async ({ input }) => {
      const [reviewsList, stats] = await Promise.all([
        db.getReviewsByPerformerId(input.performerId),
        db.getPerformerRatingStats(input.performerId),
      ]);
      return { reviews: reviewsList, ...stats };
    }),

    /** Bulk rating stats for search result cards */
    bulkStats: publicProcedure.input(z.object({
      showIds: z.array(z.number()),
    })).query(async ({ input }) => {
      const statsMap = await db.getBulkShowRatingStats(input.showIds);
      // Convert Map to plain object for serialization
      const result: Record<number, { averageRating: number; reviewCount: number }> = {};
      Array.from(statsMap.entries()).forEach(([key, val]) => {
        result[key] = val;
      });
      return result;
    }),
  }),

  // ─── Lead Capture (Public) ──────────────────────────────────────────
  leads: router({
    submit: publicProcedure.input(z.object({
      showId: z.number(),
      teacherName: z.string().min(1).max(255),
      requesterTitle: z.string().max(255).optional(),
      schoolName: z.string().min(1).max(255),
      email: z.string().email().max(320),
      phone: z.string().max(30).optional(),
      preferredDates: z.string().max(500).optional(),
      message: z.string().max(2000).optional(),
      city: z.string().min(1).max(100),
      state: z.string().min(1).max(50),
    })).mutation(async ({ input }) => {
      const show = await db.getShowById(input.showId);
      if (!show) throw new TRPCError({ code: "NOT_FOUND", message: "Show not found" });

      const exclusiveExpiresAt = Date.now() + EXCLUSIVE_WINDOW_MS;

      const leadId = await db.createLead({
        showId: input.showId,
        performerId: show.performerId,
        categoryId: show.categoryId,
        teacherName: input.teacherName,
        requesterTitle: input.requesterTitle,
        schoolName: input.schoolName,
        email: input.email,
        phone: input.phone,
        preferredDates: input.preferredDates,
        message: input.message,
        city: input.city,
        state: input.state,
        exclusiveExpiresAt,
      });

      // Send exclusive lead alert email to the performer
      // Only includes show name, city/state, and notes — NO contact info
      const { sendExclusiveLeadAlert, sendLeadRequestNotificationEmail, sendLeadRequestConfirmation } = await import("./emailService");
      sendExclusiveLeadAlert(leadId).catch((err: unknown) => {
        console.error("[Leads] Failed to send exclusive lead alert:", err);
      });

      // Send confirmation email to school
      sendLeadRequestConfirmation(
        input.schoolName,
        show.title,
        input.city,
        input.state,
        input.message
      ).catch((err: unknown) => {
        console.error("[Leads] Failed to send lead request confirmation:", err);
      });

      // Send lead request notification to performer with school contact info
      const performer = await db.getPerformerProfileById(show.performerId);
      if (performer) {
        sendLeadRequestNotificationEmail({
          performerEmail: performer.contactEmail,
          performerName: performer.businessName,
          showTitle: show.title,
          schoolName: input.schoolName,
          teacherName: input.teacherName,
          requesterTitle: input.requesterTitle,
          schoolEmail: input.email,
          schoolPhone: input.phone,
          city: input.city,
          state: input.state,
          preferredDates: input.preferredDates,
          message: input.message,
          leadId,
        }).catch((err: unknown) => {
          console.error("[Leads] Failed to send lead request notification:", err);
        });
      }

      // Also notify admin of new lead
      notifyOwner({
        title: "New Lead Received",
        content: `New lead #${leadId} for show "${show.title}" in ${input.city}, ${input.state}. Status: exclusive. Teacher: ${input.teacherName}, School: ${input.schoolName}.`,
      }).catch(() => {});

      return { success: true, leadId };
    }),
  }),

  // ─── Admin ──────────────────────────────────────────────────────────
  admin: router({
    performers: adminProcedure.input(z.object({
      status: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      return db.getAllPerformerProfiles(input?.status);
    }),

    approvePerformer: adminProcedure.input(z.object({
      id: z.number(),
      origin: z.string().optional(),
    })).mutation(async ({ input }) => {
      await db.updatePerformerStatus(input.id, "approved");
      // Send approval notification email to performer
      const { sendApprovalEmail, sendPerformerTipsEmail } = await import("./emailService");
      sendApprovalEmail(input.id, input.origin).catch((err: unknown) => {
        console.error("[Admin] Failed to send approval email:", err);
      });
      // Send tips email to help performer get started
      sendPerformerTipsEmail(input.id, input.origin).catch((err: unknown) => {
        console.error("[Admin] Failed to send performer tips email:", err);
      });
      return { success: true };
    }),

    rejectPerformer: adminProcedure.input(z.object({
      id: z.number(),
      reason: z.string().optional(),
    })).mutation(async ({ input }) => {
      await db.updatePerformerStatus(input.id, "rejected", input.reason);
      return { success: true };
    }),

    leads: adminProcedure.input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
      status: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      const [allLeads, total] = await Promise.all([
        db.getAllLeadsAdmin(input?.limit ?? 50, input?.offset ?? 0, input?.status),
        db.getAllLeadsCount(input?.status),
      ]);

      // Enrich leads with purchase info and show titles
      const enrichedLeads = await Promise.all(allLeads.map(async (lead: any) => {
        const purchases = await db.getLeadPurchasesByLeadId(lead.id);
        const show = await db.getShowById(lead.showId);
        const performer = await db.getPerformerProfileById(lead.performerId);
        return {
          ...lead,
          showTitle: show?.title ?? "Unknown",
          performerName: performer?.businessName ?? "Unknown",
          performerEmail: performer?.contactEmail ?? "",
          purchaseCount: purchases.length,
          totalRevenue: purchases.reduce((sum: number, p: any) => sum + p.amountCents, 0),
          purchases: purchases.map((p: any) => ({
            id: p.id,
            amountCents: p.amountCents,
            purchasedAt: p.purchasedAt,
            performerId: p.performerId,
          })),
        };
      }));

      return { leads: enrichedLeads, total };
    }),

    analytics: adminProcedure.query(async () => {
      const [leadStats, revenueStats] = await Promise.all([
        db.getLeadStats(),
        db.getRevenueStats(),
      ]);
      return { leadStats, revenueStats };
    }),

    settings: adminProcedure.query(async () => {
      return db.getAllSettings();
    }),

    updateSetting: adminProcedure.input(z.object({
      key: z.string(),
      value: z.string(),
    })).mutation(async ({ input }) => {
      await db.upsertSetting(input.key, input.value);
      return { success: true };
    }),

    // ─── Admin Review Management ─────────────────────────────────────
    reviews: adminProcedure.input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    }).optional()).query(async ({ input }) => {
      const [allReviews, total] = await Promise.all([
        db.getAllReviewsAdmin(input?.limit ?? 50, input?.offset ?? 0),
        db.getAllReviewsCount(),
      ]);
      return { reviews: allReviews, total };
    }),

    approveReview: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.updateReviewStatus(input.id, "approved");
      return { success: true };
    }),

    rejectReview: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.updateReviewStatus(input.id, "rejected");
      return { success: true };
    }),

    deleteReview: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteReview(input.id);
      return { success: true };
    }),

    // ─── Email List Exports ────────────────────────────────────────────
    performerEmails: adminProcedure.query(async () => {
      return db.getPerformerEmailList();
    }),

    schoolEmails: adminProcedure.query(async () => {
      const allEmails = await db.getSchoolEmailList();
      // Deduplicate by email address, keeping the most recent entry
      const seen = new Map<string, typeof allEmails[0]>();
      for (const entry of allEmails) {
        const key = entry.email.toLowerCase();
        if (!seen.has(key)) seen.set(key, entry);
      }
      return Array.from(seen.values());
    }),

    // ─── Admin User Management ────────────────────────────────────────
    users: adminProcedure.input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
      search: z.string().optional(),
    }).optional()).query(async ({ input }) => {
      const [userList, total] = await Promise.all([
        db.getAllUsers(input?.limit ?? 50, input?.offset ?? 0, input?.search),
        db.getUserCount(input?.search),
      ]);
      return { users: userList, total };
    }),

    promoteToAdmin: adminProcedure.input(z.object({
      userId: z.number(),
    })).mutation(async ({ input, ctx }) => {
      const targetUser = await db.getUserById(input.userId);
      if (!targetUser) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      if (targetUser.role === "admin") throw new TRPCError({ code: "BAD_REQUEST", message: "User is already an admin" });
      await db.updateUserRole(input.userId, "admin");
      return { success: true };
    }),

    demoteFromAdmin: adminProcedure.input(z.object({
      userId: z.number(),
    })).mutation(async ({ input, ctx }) => {
      const targetUser = await db.getUserById(input.userId);
      if (!targetUser) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      if (targetUser.role !== "admin") throw new TRPCError({ code: "BAD_REQUEST", message: "User is not an admin" });
      // Prevent self-demotion
      if (targetUser.id === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot demote yourself" });
      await db.updateUserRole(input.userId, "user");
      return { success: true };
    }),
  }),

  // ─── Blog (Public + Admin) ───────────────────────────────────────────────────
  blog: router({
    // Public: List all published blog posts
    list: publicProcedure.input(z.object({
      limit: z.number().min(1).max(50).default(10),
      offset: z.number().min(0).default(0),
      search: z.string().optional(),
    })).query(async ({ input }) => {
      return blogDb.listPublishedBlogPosts(input);
    }),

    // Public: Get blog post by slug
    getBySlug: publicProcedure.input(z.object({
      slug: z.string(),
    })).query(async ({ input }) => {
      const post = await blogDb.getBlogPostBySlug(input.slug);
      if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Blog post not found" });
      const postData = await blogDb.getBlogPostWithRelations(post.id);
      return postData;
    }),

    // Public: Get related posts
    getRelated: publicProcedure.input(z.object({
      postId: z.number(),
      limit: z.number().min(1).max(10).default(3),
    })).query(async ({ input }) => {
      return blogDb.getRelatedBlogPosts(input.postId, input.limit);
    }),

    // Public: List blog categories
    categories: publicProcedure.query(async () => {
      return blogDb.listBlogCategories();
    }),

    // Admin: Create blog post
    create: adminProcedure.input(z.object({
      title: z.string().min(1).max(255),
      content: z.string().min(1),
      excerpt: z.string().optional(),
      featuredImageUrl: z.string().url().optional(),
      categoryIds: z.array(z.number()).optional(),
      tagIds: z.array(z.number()).optional(),
      published: z.boolean().default(false),
    })).mutation(async ({ input, ctx }) => {
      const post = await blogDb.createBlogPost({
        ...input,
        authorId: ctx.user.id,
        publishedAt: input.published ? new Date() : undefined,
      });
      return post;
    }),

    // Admin: Update blog post
    update: adminProcedure.input(z.object({
      postId: z.number(),
      title: z.string().min(1).max(255).optional(),
      content: z.string().min(1).optional(),
      excerpt: z.string().optional(),
      featuredImageUrl: z.string().url().optional(),
      categoryIds: z.array(z.number()).optional(),
      tagIds: z.array(z.number()).optional(),
      published: z.boolean().optional(),
    })).mutation(async ({ input }) => {
      const { postId, ...updateData } = input;
      const post = await blogDb.updateBlogPost(postId, {
        ...updateData,
        publishedAt: updateData.published ? new Date() : undefined,
      });
      return post;
    }),

    // Admin: Delete blog post
    delete: adminProcedure.input(z.object({
      postId: z.number(),
    })).mutation(async ({ input }) => {
      await blogDb.deleteBlogPost(input.postId);
      return { success: true };
    }),

    // Admin: Create blog category
    createCategory: adminProcedure.input(z.object({
      name: z.string().min(1).max(100),
      description: z.string().optional(),
    })).mutation(async ({ input }) => {
      return blogDb.createBlogCategory(input);
    }),

    // Admin: Create blog tag
    createTag: adminProcedure.input(z.object({
      name: z.string().min(1).max(100),
    })).mutation(async ({ input }) => {
      return blogDb.createBlogTag(input);
    }),

    // Admin: List all tags
    tags: adminProcedure.query(async () => {
      return blogDb.listBlogTags();
    }),
  }),

  // ─── Data Subject Requests (GDPR/CCPA) ───────────────────────────────────
  dataSubjectRequest: router({
    // Public: Submit a data subject request
    submit: publicProcedure.input(z.object({
      requestType: z.enum(["access", "deletion"]),
      requestorName: z.string().min(1).max(255),
      requestorEmail: z.string().email().max(320),
      requestorPhone: z.string().max(30).optional(),
      jurisdiction: z.enum(["gdpr", "ccpa", "other"]),
      reason: z.string().max(1000).optional(),
    })).mutation(async ({ input }) => {
      const result = await dsrDb.submitDataSubjectRequest(input);
      
      // Send verification email
      sendDataSubjectRequestVerificationEmail(
        input.requestorEmail,
        input.requestorName,
        result.verificationToken,
        input.requestType
      ).catch((err: unknown) => {
        console.error("[DSR] Failed to send verification email:", err);
      });

      return {
        success: true,
        message: "Request submitted. Please check your email to verify.",
      };
    }),

    // Public: Verify a data subject request via email token
    verify: publicProcedure.input(z.object({
      token: z.string(),
    })).mutation(async ({ input }) => {
      try {
        const request = await dsrDb.verifyDataSubjectRequest(input.token);
        return {
          success: true,
          message: "Request verified successfully. We will process your request within 30 days.",
          requestType: request.requestType,
        };
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "Failed to verify request",
        });
      }
    }),

    // Admin: Get pending requests
    getPending: adminProcedure.query(async () => {
      return dsrDb.getPendingDataSubjectRequests();
    }),

    // Admin: Get request by ID
    getById: adminProcedure.input(z.object({
      id: z.number(),
    })).query(async ({ input }) => {
      return dsrDb.getDataSubjectRequest(input.id);
    }),

    // Admin: Update request status
    updateStatus: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["processing", "completed", "rejected"]),
      processingNotes: z.string().optional(),
    })).mutation(async ({ input }) => {
      await dsrDb.updateDataSubjectRequestStatus(
        input.id,
        input.status,
        input.processingNotes
      );
      return { success: true };
    }),
  }),

  contact: router({
    submit: publicProcedure.input(z.object({
      name: z.string().min(2).max(255),
      email: z.string().email().max(320),
      phone: z.string().max(30).optional(),
      subject: z.string().min(5).max(255),
      message: z.string().min(10).max(5000),
      userType: z.enum(["school", "performer", "other"]),
    })).mutation(async ({ input, ctx }) => {
      try {
        const ipAddress = ctx.req.headers["x-forwarded-for"]?.toString().split(",")[0] || ctx.req.socket.remoteAddress || "unknown";
        const userAgent = ctx.req.headers["user-agent"]?.toString() || "unknown";
        
        await contactDb.submitContactForm({
          name: input.name,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          message: input.message,
          userType: input.userType,
          ipAddress,
          userAgent,
        });
        
        // Notify owner of new contact submission
        await notifyOwner({
          title: "New Contact Form Submission",
          content: `New ${input.userType} inquiry from ${input.name} (${input.email})\n\nSubject: ${input.subject}`,
        }).catch(err => console.error("[Contact] Failed to notify owner:", err));
        
        return { success: true, message: "Thank you for your message. We will get back to you soon." };
      } catch (error) {
        console.error("[Contact] Failed to submit form:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to submit contact form" });
      }
    }),

    list: adminProcedure.input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    })).query(async ({ input }) => {
      return contactDb.getContactSubmissions(input.limit, input.offset);
    }),

    getById: adminProcedure.input(z.object({
      id: z.number(),
    })).query(async ({ input }) => {
      const submission = await contactDb.getContactSubmissionById(input.id);
      if (!submission) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Contact submission not found" });
      }
      return submission;
    }),

    updateStatus: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["new", "read", "responded", "archived"]),
      adminNotes: z.string().optional(),
    })).mutation(async ({ input }) => {
      await contactDb.updateContactSubmissionStatus(input.id, input.status, input.adminNotes);
      return { success: true };
    }),

    delete: adminProcedure.input(z.object({
      id: z.number(),
    })).mutation(async ({ input }) => {
      await contactDb.deleteContactSubmission(input.id);
      return { success: true };
    }),

    sendReply: adminProcedure.input(z.object({
      id: z.number(),
      replyMessage: z.string().min(10).max(5000),
    })).mutation(async ({ input }) => {
      try {
        const submission = await contactDb.getContactSubmissionById(input.id);
        if (!submission) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Contact submission not found" });
        }

        const { sendContactReplyEmail } = await import("./emailService");
        const emailSent = await sendContactReplyEmail(
          submission.email,
          submission.name,
          submission.subject,
          input.replyMessage
        );

        if (!emailSent) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send reply email" });
        }

        await contactDb.updateContactSubmissionStatus(input.id, "responded");

        return { success: true, message: "Reply sent successfully" };
      } catch (error) {
        console.error("[Contact] Failed to send reply:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send reply" });
      }
    }),
  }),

  analytics: router({
    contactSubmissions: adminProcedure
      .input(z.object({ daysBack: z.number().default(30) }))
      .query(async ({ input }) => {
        const { getContactSubmissionAnalytics } = await import("./analytics");
        return getContactSubmissionAnalytics(input.daysBack);
      }),

    leadPerformance: adminProcedure
      .input(z.object({ daysBack: z.number().default(30) }))
      .query(async ({ input }) => {
        const { getLeadPerformanceMetrics } = await import("./analytics");
        return getLeadPerformanceMetrics(input.daysBack);
      }),
  }),
});

export type AppRouter = typeof appRouter;
