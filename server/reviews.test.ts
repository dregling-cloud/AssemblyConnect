import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => {
  return {
    getShowById: vi.fn(),
    createReview: vi.fn(),
    getReviewsByShowId: vi.fn(),
    getShowRatingStats: vi.fn(),
    getReviewsByPerformerId: vi.fn(),
    getPerformerRatingStats: vi.fn(),
    getBulkShowRatingStats: vi.fn(),
    getAllReviewsAdmin: vi.fn(),
    getAllReviewsCount: vi.fn(),
    updateReviewStatus: vi.fn(),
    deleteReview: vi.fn(),
    // Other db functions needed by the router
    getAllCategories: vi.fn().mockResolvedValue([]),
    searchShows: vi.fn().mockResolvedValue({ shows: [], total: 0 }),
    getShowBySlug: vi.fn(),
    getPerformerProfileByUserId: vi.fn(),
    getPerformerProfileById: vi.fn(),
    createPerformerProfile: vi.fn(),
    updatePerformerProfile: vi.fn(),
    getShowsByPerformerId: vi.fn().mockResolvedValue([]),
    createShow: vi.fn(),
    updateShow: vi.fn(),
    getLeadById: vi.fn(),
    createLead: vi.fn(),
    transitionExpiredLeads: vi.fn(),
    getAvailableLeadsForPerformer: vi.fn().mockResolvedValue([]),
    getPurchasedLeadsForPerformer: vi.fn().mockResolvedValue([]),
    hasPerformerPurchasedLead: vi.fn(),
    getAllPerformerProfiles: vi.fn().mockResolvedValue([]),
    updatePerformerStatus: vi.fn(),
    getAllLeadsAdmin: vi.fn().mockResolvedValue([]),
    getAllLeadsCount: vi.fn().mockResolvedValue(0),
    getLeadStats: vi.fn().mockResolvedValue({ total: 0, exclusive: 0, open: 0, purchased: 0 }),
    getRevenueStats: vi.fn().mockResolvedValue({ totalRevenue: 0, totalPurchases: 0 }),
    getAllSettings: vi.fn().mockResolvedValue([]),
    upsertSetting: vi.fn(),
    getCategoryById: vi.fn(),
    createLeadPurchase: vi.fn(),
    getLeadPurchasesByLeadId: vi.fn().mockResolvedValue([]),
    markLeadPurchased: vi.fn(),
  };
});

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("reviews", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("reviews.submit", () => {
    it("creates a review for a valid show", async () => {
      const db = await import("./db");
      (db.getShowById as any).mockResolvedValue({ id: 1, title: "Science Show", performerId: 10 });
      (db.createReview as any).mockResolvedValue(42);

      const caller = appRouter.createCaller(createPublicContext());
      const result = await caller.reviews.submit({
        showId: 1,
        reviewerName: "Jane Smith",
        schoolName: "Lincoln Elementary",
        rating: 5,
        title: "Amazing show!",
        body: "The kids loved it.",
      });

      expect(result.success).toBe(true);
      expect(result.reviewId).toBe(42);
      expect(db.createReview).toHaveBeenCalledWith(
        expect.objectContaining({
          showId: 1,
          performerId: 10,
          reviewerName: "Jane Smith",
          schoolName: "Lincoln Elementary",
          rating: 5,
          title: "Amazing show!",
          body: "The kids loved it.",
        })
      );
    });

    it("throws NOT_FOUND for non-existent show", async () => {
      const db = await import("./db");
      (db.getShowById as any).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createPublicContext());
      await expect(
        caller.reviews.submit({
          showId: 999,
          reviewerName: "Jane",
          schoolName: "School",
          rating: 3,
        })
      ).rejects.toThrow("Show not found");
    });

    it("validates rating is between 1 and 5", async () => {
      const caller = appRouter.createCaller(createPublicContext());
      await expect(
        caller.reviews.submit({
          showId: 1,
          reviewerName: "Jane",
          schoolName: "School",
          rating: 0,
        })
      ).rejects.toThrow();

      await expect(
        caller.reviews.submit({
          showId: 1,
          reviewerName: "Jane",
          schoolName: "School",
          rating: 6,
        })
      ).rejects.toThrow();
    });
  });

  describe("reviews.getByShow", () => {
    it("returns reviews and stats for a show", async () => {
      const db = await import("./db");
      const mockReviews = [
        { id: 1, showId: 1, rating: 5, reviewerName: "Jane", schoolName: "School A", status: "approved", createdAt: new Date() },
        { id: 2, showId: 1, rating: 4, reviewerName: "Bob", schoolName: "School B", status: "approved", createdAt: new Date() },
      ];
      (db.getReviewsByShowId as any).mockResolvedValue(mockReviews);
      (db.getShowRatingStats as any).mockResolvedValue({ averageRating: 4.5, reviewCount: 2 });

      const caller = appRouter.createCaller(createPublicContext());
      const result = await caller.reviews.getByShow({ showId: 1 });

      expect(result.reviews).toHaveLength(2);
      expect(result.averageRating).toBe(4.5);
      expect(result.reviewCount).toBe(2);
    });
  });

  describe("reviews.bulkStats", () => {
    it("returns rating stats for multiple shows", async () => {
      const db = await import("./db");
      const mockMap = new Map<number, { averageRating: number; reviewCount: number }>();
      mockMap.set(1, { averageRating: 4.5, reviewCount: 10 });
      mockMap.set(2, { averageRating: 3.8, reviewCount: 5 });
      (db.getBulkShowRatingStats as any).mockResolvedValue(mockMap);

      const caller = appRouter.createCaller(createPublicContext());
      const result = await caller.reviews.bulkStats({ showIds: [1, 2, 3] });

      expect(result[1]).toEqual({ averageRating: 4.5, reviewCount: 10 });
      expect(result[2]).toEqual({ averageRating: 3.8, reviewCount: 5 });
      expect(result[3]).toBeUndefined();
    });
  });

  describe("admin review management", () => {
    it("lists all reviews for admin", async () => {
      const db = await import("./db");
      (db.getAllReviewsAdmin as any).mockResolvedValue([
        { id: 1, reviewerName: "Jane", status: "pending", rating: 5 },
      ]);
      (db.getAllReviewsCount as any).mockResolvedValue(1);

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.admin.reviews();

      expect(result.reviews).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it("approves a review", async () => {
      const db = await import("./db");
      (db.updateReviewStatus as any).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.admin.approveReview({ id: 1 });

      expect(result.success).toBe(true);
      expect(db.updateReviewStatus).toHaveBeenCalledWith(1, "approved");
    });

    it("rejects a review", async () => {
      const db = await import("./db");
      (db.updateReviewStatus as any).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.admin.rejectReview({ id: 1 });

      expect(result.success).toBe(true);
      expect(db.updateReviewStatus).toHaveBeenCalledWith(1, "rejected");
    });

    it("deletes a review", async () => {
      const db = await import("./db");
      (db.deleteReview as any).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.admin.deleteReview({ id: 1 });

      expect(result.success).toBe(true);
      expect(db.deleteReview).toHaveBeenCalledWith(1);
    });
  });
});
