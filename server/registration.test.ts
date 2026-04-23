import { describe, expect, it, vi, beforeEach } from "vitest";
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
  createVerificationCode: vi.fn(),
  verifyEmailCode: vi.fn(),
  cleanupExpiredVerificationCodes: vi.fn(),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock emailService
vi.mock("./emailService", () => ({
  sendWelcomeEmail: vi.fn().mockResolvedValue(true),
  sendNewPerformerAdminAlert: vi.fn().mockResolvedValue(true),
  sendApprovalEmail: vi.fn().mockResolvedValue(true),
  sendPerformerTipsEmail: vi.fn().mockResolvedValue(true),
  sendExclusiveLeadAlert: vi.fn().mockResolvedValue(true),
  sendOpenLeadAlerts: vi.fn().mockResolvedValue(0),
  sendPurchaseConfirmation: vi.fn().mockResolvedValue(true),
  sendLeadRequestConfirmation: vi.fn().mockResolvedValue(true),
  sendLeadPurchasedNotification: vi.fn().mockResolvedValue(true),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(overrides?: Partial<AuthenticatedUser>): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-open-id",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return createAuthContext({ role: "admin" });
}

describe("Performer Registration & Onboarding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("performer.createProfile", () => {
    it("creates a new performer profile and triggers welcome email + admin alert", async () => {
      const db = await import("./db");
      const emailService = await import("./emailService");

      (db.getPerformerProfileByUserId as any).mockResolvedValue(null);
      (db.createPerformerProfile as any).mockResolvedValue(42);

      const caller = appRouter.createCaller(createAuthContext());
      const result = await caller.performer.createProfile({
        businessName: "Amazing Assembly Shows",
        contactName: "John Doe",
        contactEmail: "john@amazingshows.com",
        contactPhone: "555-1234",
        bio: "We bring science to life with interactive assembly shows!",
        origin: "https://example.com",
      });

      expect(result.id).toBe(42);

      // Verify profile was created with correct data
      expect(db.createPerformerProfile).toHaveBeenCalledWith({
        businessName: "Amazing Assembly Shows",
        contactName: "John Doe",
        contactEmail: "john@amazingshows.com",
        contactPhone: "555-1234",
        bio: "We bring science to life with interactive assembly shows!",
        userId: 1,
      });

      // Verify welcome email was sent
      expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith(42, "https://example.com");

      // Verify admin notification was sent
      expect(emailService.sendNewPerformerAdminAlert).toHaveBeenCalledWith(42);
    });

    it("rejects duplicate profile creation", async () => {
      const db = await import("./db");

      (db.getPerformerProfileByUserId as any).mockResolvedValue({
        id: 1,
        businessName: "Existing Profile",
      });

      const caller = appRouter.createCaller(createAuthContext());
      await expect(
        caller.performer.createProfile({
          businessName: "Duplicate",
          contactName: "Test",
          contactEmail: "test@test.com",
        })
      ).rejects.toThrow("Profile already exists");
    });

    it("validates required fields", async () => {
      const caller = appRouter.createCaller(createAuthContext());

      // Empty business name should fail
      await expect(
        caller.performer.createProfile({
          businessName: "",
          contactName: "Test",
          contactEmail: "test@test.com",
        })
      ).rejects.toThrow();

      // Invalid email should fail
      await expect(
        caller.performer.createProfile({
          businessName: "Test Business",
          contactName: "Test",
          contactEmail: "not-an-email",
        })
      ).rejects.toThrow();
    });
  });

  describe("performer.onboardingStatus", () => {
    it("returns empty status when no profile exists", async () => {
      const db = await import("./db");
      (db.getPerformerProfileByUserId as any).mockResolvedValue(null);

      const caller = appRouter.createCaller(createAuthContext());
      const status = await caller.performer.onboardingStatus();

      expect(status.hasProfile).toBe(false);
      expect(status.profileComplete).toBe(false);
      expect(status.isApproved).toBe(false);
      expect(status.hasShows).toBe(false);
      expect(status.hasPhoto).toBe(false);
      expect(status.hasBio).toBe(false);
      expect(status.showCount).toBe(0);
    });

    it("returns correct status for a pending profile with no shows", async () => {
      const db = await import("./db");

      (db.getPerformerProfileByUserId as any).mockResolvedValue({
        id: 5,
        userId: 1,
        businessName: "Test Performer",
        contactName: "John",
        contactEmail: "john@test.com",
        bio: "A detailed bio about our assembly shows",
        photoUrl: "https://example.com/photo.jpg",
        status: "pending",
        rejectionReason: null,
      });

      (db.getShowsByPerformerId as any).mockResolvedValue([]);

      const caller = appRouter.createCaller(createAuthContext());
      const status = await caller.performer.onboardingStatus();

      expect(status.hasProfile).toBe(true);
      expect(status.profileComplete).toBe(true);
      expect(status.isApproved).toBe(false);
      expect(status.isPending).toBe(true);
      expect(status.isRejected).toBe(false);
      expect(status.hasShows).toBe(false);
      expect(status.hasPhoto).toBe(true);
      expect(status.hasBio).toBe(true);
      expect(status.showCount).toBe(0);
    });

    it("returns correct status for an approved profile with shows", async () => {
      const db = await import("./db");

      (db.getPerformerProfileByUserId as any).mockResolvedValue({
        id: 5,
        userId: 1,
        businessName: "Test Performer",
        contactName: "John",
        contactEmail: "john@test.com",
        bio: "A detailed bio about our assembly shows",
        photoUrl: "https://example.com/photo.jpg",
        status: "approved",
        rejectionReason: null,
      });

      (db.getShowsByPerformerId as any).mockResolvedValue([
        { id: 1, title: "Show 1" },
        { id: 2, title: "Show 2" },
      ]);

      const caller = appRouter.createCaller(createAuthContext());
      const status = await caller.performer.onboardingStatus();

      expect(status.hasProfile).toBe(true);
      expect(status.profileComplete).toBe(true);
      expect(status.isApproved).toBe(true);
      expect(status.hasShows).toBe(true);
      expect(status.showCount).toBe(2);
    });

    it("returns rejected status with reason", async () => {
      const db = await import("./db");

      (db.getPerformerProfileByUserId as any).mockResolvedValue({
        id: 5,
        userId: 1,
        businessName: "Test Performer",
        contactName: "John",
        contactEmail: "john@test.com",
        bio: null,
        photoUrl: null,
        status: "rejected",
        rejectionReason: "Incomplete profile information",
      });

      (db.getShowsByPerformerId as any).mockResolvedValue([]);

      const caller = appRouter.createCaller(createAuthContext());
      const status = await caller.performer.onboardingStatus();

      expect(status.hasProfile).toBe(true);
      expect(status.isApproved).toBe(false);
      expect(status.isRejected).toBe(true);
      expect(status.rejectionReason).toBe("Incomplete profile information");
      expect(status.profileComplete).toBe(false);
      expect(status.hasPhoto).toBe(false);
      expect(status.hasBio).toBe(false);
    });

    it("marks profile as incomplete when bio is too short", async () => {
      const db = await import("./db");

      (db.getPerformerProfileByUserId as any).mockResolvedValue({
        id: 5,
        userId: 1,
        businessName: "Test",
        contactName: "John",
        contactEmail: "john@test.com",
        bio: "Short",
        photoUrl: null,
        status: "pending",
        rejectionReason: null,
      });

      (db.getShowsByPerformerId as any).mockResolvedValue([]);

      const caller = appRouter.createCaller(createAuthContext());
      const status = await caller.performer.onboardingStatus();

      expect(status.hasBio).toBe(false);
      expect(status.profileComplete).toBe(false);
    });
  });

  describe("admin.approvePerformer (with approval email)", () => {
    it("approves performer and triggers approval email", async () => {
      const db = await import("./db");
      const emailService = await import("./emailService");

      (db.updatePerformerStatus as any).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.admin.approvePerformer({
        id: 5,
        origin: "https://example.com",
      });

      expect(result.success).toBe(true);
      expect(db.updatePerformerStatus).toHaveBeenCalledWith(5, "approved");
      expect(emailService.sendApprovalEmail).toHaveBeenCalledWith(5, "https://example.com");
    });
  });
});

describe("Welcome & Approval Email Templates (via router integration)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createProfile triggers sendWelcomeEmail with origin parameter", async () => {
    const db = await import("./db");
    const emailService = await import("./emailService");

    (db.getPerformerProfileByUserId as any).mockResolvedValue(null);
    (db.createPerformerProfile as any).mockResolvedValue(99);

    const caller = appRouter.createCaller(createAuthContext());
    await caller.performer.createProfile({
      businessName: "Test Shows",
      contactName: "Jane",
      contactEmail: "jane@test.com",
      bio: "Great shows for kids",
      origin: "https://custom-domain.com",
    });

    // Welcome email should be called with the profile ID and origin
    expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith(99, "https://custom-domain.com");
    // Admin alert should be called with the profile ID
    expect(emailService.sendNewPerformerAdminAlert).toHaveBeenCalledWith(99);
  });

  it("createProfile works without origin parameter", async () => {
    const db = await import("./db");
    const emailService = await import("./emailService");

    (db.getPerformerProfileByUserId as any).mockResolvedValue(null);
    (db.createPerformerProfile as any).mockResolvedValue(100);

    const caller = appRouter.createCaller(createAuthContext());
    await caller.performer.createProfile({
      businessName: "No Origin Shows",
      contactName: "Bob",
      contactEmail: "bob@test.com",
    });

    // Should still be called, with undefined origin
    expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith(100, undefined);
    expect(emailService.sendNewPerformerAdminAlert).toHaveBeenCalledWith(100);
  });

  it("approvePerformer triggers sendApprovalEmail with origin", async () => {
    const db = await import("./db");
    const emailService = await import("./emailService");

    (db.updatePerformerStatus as any).mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createAdminContext());
    await caller.admin.approvePerformer({
      id: 77,
      origin: "https://admin-domain.com",
    });

    expect(db.updatePerformerStatus).toHaveBeenCalledWith(77, "approved");
    expect(emailService.sendApprovalEmail).toHaveBeenCalledWith(77, "https://admin-domain.com");
  });

  it("approvePerformer works without origin parameter", async () => {
    const db = await import("./db");
    const emailService = await import("./emailService");

    (db.updatePerformerStatus as any).mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createAdminContext());
    await caller.admin.approvePerformer({ id: 88 });

    expect(emailService.sendApprovalEmail).toHaveBeenCalledWith(88, undefined);
  });
});
