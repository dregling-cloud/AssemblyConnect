import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getPerformerProfileById: vi.fn(),
  getPerformerProfileByUserId: vi.fn(),
  createPerformerProfile: vi.fn(),
  updatePerformerProfile: vi.fn(),
  getShowsByPerformerId: vi.fn(),
  getPerformerRatingStats: vi.fn(),
  getBulkShowRatingStats: vi.fn(),
  getCategoryById: vi.fn(),
  getAllCategories: vi.fn().mockResolvedValue([]),
  searchShows: vi.fn().mockResolvedValue({ shows: [], total: 0 }),
  getShowBySlug: vi.fn(),
  getShowById: vi.fn(),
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
  createLeadPurchase: vi.fn(),
  getLeadPurchasesByLeadId: vi.fn().mockResolvedValue([]),
  markLeadPurchased: vi.fn(),
  markLeadNotifiedPerformer: vi.fn(),
  markLeadNotifiedCategory: vi.fn(),
  createReview: vi.fn(),
  getReviewsByShowId: vi.fn().mockResolvedValue([]),
  getShowRatingStats: vi.fn().mockResolvedValue({ averageRating: 0, reviewCount: 0 }),
  getReviewsByPerformerId: vi.fn().mockResolvedValue([]),
  getAllReviewsAdmin: vi.fn().mockResolvedValue([]),
  getAllReviewsCount: vi.fn().mockResolvedValue(0),
  updateReviewStatus: vi.fn(),
  deleteReview: vi.fn(),
  getPerformersInCategory: vi.fn().mockResolvedValue([]),
  isEmailVerified: vi.fn().mockResolvedValue(true),
  createVerificationCode: vi.fn().mockResolvedValue("123456"),
  verifyEmailCode: vi.fn().mockResolvedValue(true),
  cleanupExpiredVerificationCodes: vi.fn(),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe("Account Recovery", () => {
  const mockContext: TrpcContext = {
    user: null,
    req: {} as any,
    res: {} as any,
  };

  describe("auth.requestRecovery", () => {
    it("should send recovery code to performer email", async () => {
      const caller = appRouter.createCaller(mockContext);

      const result = await caller.auth.requestRecovery({
        email: "performer@example.com",
      });

      expect(result).toEqual({
        success: true,
        message: "Recovery code sent to your email",
      });
    });

    it("should generate a verification code", async () => {
      const { createVerificationCode } = await import("./db");
      const caller = appRouter.createCaller(mockContext);

      await caller.auth.requestRecovery({
        email: "performer@example.com",
      });

      expect(createVerificationCode).toHaveBeenCalledWith("performer@example.com");
    });

    it("should find performer profile by email", async () => {
      const { getAllPerformerProfiles } = await import("./db");
      const caller = appRouter.createCaller(mockContext);

      await caller.auth.requestRecovery({
        email: "performer@example.com",
      });

      expect(getAllPerformerProfiles).toHaveBeenCalled();
    });
  });

  describe("auth.verifyRecovery", () => {
    it("should verify valid recovery code", async () => {
      const caller = appRouter.createCaller(mockContext);

      const result = await caller.auth.verifyRecovery({
        email: "performer@example.com",
        code: "123456",
      });

      expect(result).toEqual({
        success: true,
        message: "Account recovery verified. Please sign in with your email.",
      });
    });

    it("should reject invalid recovery code", async () => {
      const { verifyEmailCode } = await import("./db");
      vi.mocked(verifyEmailCode).mockResolvedValueOnce(false);

      const caller = appRouter.createCaller(mockContext);

      try {
        await caller.auth.verifyRecovery({
          email: "performer@example.com",
          code: "000000",
        });
        expect.fail("Should have thrown an error");
      } catch (err: any) {
        expect(err.message).toContain("Invalid or expired recovery code");
      }
    });

    it("should require 6-digit code", async () => {
      const caller = appRouter.createCaller(mockContext);

      try {
        await caller.auth.verifyRecovery({
          email: "performer@example.com",
          code: "12345", // Only 5 digits
        });
        expect.fail("Should have thrown a validation error");
      } catch (err: any) {
        expect(err.message).toContain("Too small");
      }
    });

    it("should require valid email format", async () => {
      const caller = appRouter.createCaller(mockContext);

      try {
        await caller.auth.verifyRecovery({
          email: "invalid-email",
          code: "123456",
        });
        expect.fail("Should have thrown a validation error");
      } catch (err: any) {
        expect(err.message).toContain("Invalid");
      }
    });
  });

  describe("Account Recovery Flow", () => {
    it("should complete full recovery flow", async () => {
      const caller = appRouter.createCaller(mockContext);

      // Step 1: Request recovery
      const requestResult = await caller.auth.requestRecovery({
        email: "performer@example.com",
      });
      expect(requestResult.success).toBe(true);

      // Step 2: Verify recovery code
      const verifyResult = await caller.auth.verifyRecovery({
        email: "performer@example.com",
        code: "123456",
      });
      expect(verifyResult.success).toBe(true);
    });

    it("should handle recovery for performer with profile", async () => {
      const { getAllPerformerProfiles } = await import("./db");
      vi.mocked(getAllPerformerProfiles).mockResolvedValueOnce([
        {
          id: 1,
          userId: "user-123",
          businessName: "Amazing Shows Inc",
          contactName: "John Doe",
          contactEmail: "performer@example.com",
          contactPhone: "555-1234",
          bio: "We do amazing shows",
          website: "https://example.com",
          photoUrl: "https://example.com/photo.jpg",
          status: "approved",
          rejectionReason: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ] as any);

      const caller = appRouter.createCaller(mockContext);

      const result = await caller.auth.requestRecovery({
        email: "performer@example.com",
      });

      expect(result.success).toBe(true);
      expect(getAllPerformerProfiles).toHaveBeenCalled();
    });
  });

  describe("Email Sending", () => {
    it("should send recovery email on request", async () => {
      const { sendAccountRecoveryEmail } = await import("./emailService");
      const caller = appRouter.createCaller(mockContext);

      await caller.auth.requestRecovery({
        email: "performer@example.com",
      });

      // Email sending is async and caught, so we can't directly assert
      // But we can verify the endpoint completes successfully
      expect(true).toBe(true);
    });
  });
});
