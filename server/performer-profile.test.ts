import { describe, it, expect, vi, beforeAll } from "vitest";
import { appRouter } from "./routers";

const createPublicContext = () => ({
  user: null,
  req: { headers: {} },
  res: {},
});

const createProtectedContext = () => ({
  user: { id: 1, email: "user@test.com", role: "user" },
  req: { headers: {} },
  res: {},
});

const createAdminContext = () => ({
  user: { id: 1, email: "admin@test.com", role: "admin" },
  req: { headers: {} },
  res: {},
});

describe("Performer Profile Visibility", () => {
  beforeAll(() => {
    vi.mock("./db", () => ({
      getPerformerProfileById: vi.fn(),
      getShowsByPerformerId: vi.fn(),
      getPerformerRatingStats: vi.fn(),
      getBulkShowRatingStats: vi.fn(),
      getCategoryById: vi.fn(),
    }));
  });

  describe("performerAdmin.getById", () => {
    it("admin can access performer profile with full contact info", async () => {
      const db = await import("./db");

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 1,
        userId: 10,
        businessName: "Test Performer",
        contactName: "John Doe",
        contactEmail: "john@secret.com",
        contactPhone: "555-1234",
        bio: "Bio text",
        photoUrl: null,
        website: null,
        status: "approved",
        rejectionReason: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      (db.getShowsByPerformerId as any).mockResolvedValue([]);
      (db.getPerformerRatingStats as any).mockResolvedValue({ averageRating: 0, reviewCount: 0 });
      (db.getBulkShowRatingStats as any).mockResolvedValue(new Map());

      const caller = appRouter.createCaller(createAdminContext());
      const result = await caller.performerAdmin.getById({ id: 1 });

      // Admin should see full contact info
      expect(result.profile.contactEmail).toBe("john@secret.com");
      expect(result.profile.contactName).toBe("John Doe");
      expect(result.profile.contactPhone).toBe("555-1234");
      expect(result.profile.businessName).toBe("Test Performer");
    });

    it("rejects non-admin access to performer profile", async () => {
      const caller = appRouter.createCaller(createProtectedContext());
      try {
        await caller.performerAdmin.getById({ id: 1 });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("rejects public access to performer profile", async () => {
      const caller = appRouter.createCaller(createPublicContext());
      try {
        await caller.performerAdmin.getById({ id: 1 });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("performerPublic endpoint removed", () => {
    it("performerPublic endpoint should not exist", () => {
      const router = appRouter;
      // @ts-ignore - checking that performerPublic doesn't exist
      expect(router._def.procedures.performerPublic).toBeUndefined();
    });
  });


});
