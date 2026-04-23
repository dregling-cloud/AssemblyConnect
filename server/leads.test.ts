import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { EXCLUSIVE_WINDOW_MS, DEFAULT_EXCLUSIVE_PRICE_CENTS, DEFAULT_OPEN_PRICE_CENTS } from "../shared/types";

// ─── Mock db module ──────────────────────────────────────────────────────────

vi.mock("./db", () => ({
  getAllCategories: vi.fn(),
  searchShows: vi.fn(),
  getShowBySlug: vi.fn(),
  getShowById: vi.fn(),
  getCategoryById: vi.fn(),
  getPerformerProfileById: vi.fn(),
  getPerformerProfileByUserId: vi.fn(),
  getShowsByPerformerId: vi.fn(),
  transitionExpiredLeads: vi.fn(),
  getAvailableLeadsForPerformer: vi.fn(),
  getPurchasedLeadsForPerformer: vi.fn(),
  getLeadById: vi.fn(),
  hasPerformerPurchasedLead: vi.fn(),
  createLeadPurchase: vi.fn(),
  markLeadPurchased: vi.fn(),
  createLead: vi.fn(),
  createPerformerProfile: vi.fn(),
  updatePerformerProfile: vi.fn(),
  createShow: vi.fn(),
  updateShow: vi.fn(),
  getAllPerformerProfiles: vi.fn(),
  updatePerformerStatus: vi.fn(),
  getAllLeadsAdmin: vi.fn(),
  getAllLeadsCount: vi.fn(),
  getLeadStats: vi.fn(),
  getRevenueStats: vi.fn(),
  getAllSettings: vi.fn(),
  upsertSetting: vi.fn(),
}));
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));
vi.mock("./stripe", () => ({
  createLeadCheckoutSession: vi.fn().mockResolvedValue({
    url: "https://checkout.stripe.com/test-session",
  }),
}));

import * as db from "./db";
const mockDb = vi.mocked(db);

// ─── Helpers ─────────────────────────────────────────────────────────────────

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(overrides: Partial<AuthenticatedUser> = {}): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "performer-user",
    email: "performer@example.com",
    name: "Test Performer",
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
  return createAuthContext({ id: 99, role: "admin", openId: "admin-user" });
}

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe("categories.list", () => {
  it("returns all categories", async () => {
    const categories = [
      { id: 1, name: "STEM", slug: "stem" },
      { id: 2, name: "Anti-Bullying", slug: "anti-bullying" },
    ];
    mockDb.getAllCategories.mockResolvedValue(categories);

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.categories.list();

    expect(result).toEqual(categories);
    expect(mockDb.getAllCategories).toHaveBeenCalledOnce();
  });
});

describe("shows.search", () => {
  it("returns search results with total count", async () => {
    const searchResult = { shows: [{ id: 1, title: "STEM Show" }], total: 1 };
    mockDb.searchShows.mockResolvedValue(searchResult);

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.shows.search({ limit: 20, offset: 0 });

    expect(result).toEqual(searchResult);
    expect(mockDb.searchShows).toHaveBeenCalledWith({
      limit: 20,
      offset: 0,
    });
  });

  it("passes filter parameters correctly", async () => {
    mockDb.searchShows.mockResolvedValue({ shows: [], total: 0 });

    const caller = appRouter.createCaller(createPublicContext());
    await caller.shows.search({
      categoryId: 1,
      gradeLevel: "k-5",
      state: "Texas",
      query: "magic",
      limit: 10,
      offset: 0,
    });

    expect(mockDb.searchShows).toHaveBeenCalledWith({
      categoryId: 1,
      gradeLevel: "k-5",
      state: "Texas",
      query: "magic",
      limit: 10,
      offset: 0,
    });
  });
});

describe("shows.getBySlug", () => {
  it("returns show with performer and category", async () => {
    const show = { id: 1, title: "Magic Show", slug: "magic-show", performerId: 1, categoryId: 1 };
    const performer = { id: 1, businessName: "Magic Corp" };
    const category = { id: 1, name: "Comedy/Magic" };

    mockDb.getShowBySlug.mockResolvedValue(show);
    mockDb.getPerformerProfileById.mockResolvedValue(performer);
    mockDb.getCategoryById.mockResolvedValue(category);

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.shows.getBySlug({ slug: "magic-show" });

    expect(result.title).toBe("Magic Show");
    expect(result.performer).toEqual(performer);
    expect(result.category).toEqual(category);
  });

  it("throws NOT_FOUND for unknown slug", async () => {
    mockDb.getShowBySlug.mockResolvedValue(null);

    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.shows.getBySlug({ slug: "nonexistent" })).rejects.toThrow("Show not found");
  });
});

describe("leads.submit", () => {
  it("creates a lead with 72-hour exclusive window", async () => {
    const show = { id: 1, title: "STEM Show", performerId: 1, categoryId: 1 };
    const performer = { id: 1, businessName: "STEM Corp" };

    mockDb.getShowById.mockResolvedValue(show);
    mockDb.createLead.mockResolvedValue(42);
    mockDb.getPerformerProfileById.mockResolvedValue(performer);

    const caller = appRouter.createCaller(createPublicContext());
    const now = Date.now();
    const result = await caller.leads.submit({
      showId: 1,
      teacherName: "Jane Smith",
      schoolName: "Lincoln Elementary",
      email: "jane@lincoln.edu",
      city: "Austin",
      state: "Texas",
    });

    expect(result.success).toBe(true);
    expect(result.leadId).toBe(42);

    // Verify the lead was created with correct exclusive window
    const createCall = mockDb.createLead.mock.calls[0][0];
    expect(createCall.showId).toBe(1);
    expect(createCall.performerId).toBe(1);
    expect(createCall.categoryId).toBe(1);
    expect(createCall.teacherName).toBe("Jane Smith");
    expect(createCall.schoolName).toBe("Lincoln Elementary");
    expect(createCall.city).toBe("Austin");
    expect(createCall.state).toBe("Texas");
    // Exclusive window should be ~72 hours from now
    expect(createCall.exclusiveExpiresAt).toBeGreaterThanOrEqual(now + EXCLUSIVE_WINDOW_MS - 1000);
    expect(createCall.exclusiveExpiresAt).toBeLessThanOrEqual(now + EXCLUSIVE_WINDOW_MS + 1000);
  });

  it("throws NOT_FOUND for invalid show", async () => {
    mockDb.getShowById.mockResolvedValue(null);

    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.leads.submit({
        showId: 999,
        teacherName: "Jane",
        schoolName: "School",
        email: "jane@school.edu",
        city: "City",
        state: "State",
      })
    ).rejects.toThrow("Show not found");
  });
});

describe("performer.purchaseLead", () => {
  const mockProfile = { id: 1, userId: 1, businessName: "Test", contactName: "Test", contactEmail: "test@test.com", status: "approved" };
  const mockLead = {
    id: 10, showId: 1, performerId: 1, categoryId: 1, status: "exclusive",
    exclusivePrice: DEFAULT_EXCLUSIVE_PRICE_CENTS, openPrice: DEFAULT_OPEN_PRICE_CENTS,
    city: "Austin", state: "Texas", teacherName: "Jane", schoolName: "Lincoln",
    email: "jane@school.edu", phone: null, preferredDates: null, message: "Need a show",
  };

  it("creates a Stripe checkout session for exclusive lead", async () => {
    mockDb.getPerformerProfileByUserId.mockResolvedValue(mockProfile);
    mockDb.hasPerformerPurchasedLead.mockResolvedValue(false);
    mockDb.getLeadById.mockResolvedValue(mockLead);
    mockDb.transitionExpiredLeads.mockResolvedValue(undefined);
    mockDb.getShowById.mockResolvedValue({ id: 1, title: "STEM Show" });

    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.performer.purchaseLead({ leadId: 10, origin: "https://example.com" });

    expect(result.checkoutUrl).toBe("https://checkout.stripe.com/test-session");
    expect(result.price).toBe(DEFAULT_EXCLUSIVE_PRICE_CENTS);
  });

  it("creates checkout for open lead at reduced price", async () => {
    const openLead = { ...mockLead, status: "open", performerId: 999 }; // different performer
    mockDb.getPerformerProfileByUserId.mockResolvedValue(mockProfile);
    mockDb.hasPerformerPurchasedLead.mockResolvedValue(false);
    mockDb.getLeadById.mockResolvedValue(openLead);
    mockDb.transitionExpiredLeads.mockResolvedValue(undefined);
    mockDb.getShowById.mockResolvedValue({ id: 1, title: "STEM Show" });

    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.performer.purchaseLead({ leadId: 10, origin: "https://example.com" });

    expect(result.price).toBe(DEFAULT_OPEN_PRICE_CENTS);
  });

  it("rejects purchase of exclusive lead by wrong performer", async () => {
    const otherPerformerLead = { ...mockLead, performerId: 999 };
    mockDb.getPerformerProfileByUserId.mockResolvedValue(mockProfile);
    mockDb.hasPerformerPurchasedLead.mockResolvedValue(false);
    mockDb.getLeadById.mockResolvedValue(otherPerformerLead);
    mockDb.transitionExpiredLeads.mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.performer.purchaseLead({ leadId: 10, origin: "https://example.com" })
    ).rejects.toThrow("exclusively available to another performer");
  });

  it("rejects duplicate purchase", async () => {
    mockDb.getPerformerProfileByUserId.mockResolvedValue(mockProfile);
    mockDb.hasPerformerPurchasedLead.mockResolvedValue(true);

    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.performer.purchaseLead({ leadId: 10, origin: "https://example.com" })
    ).rejects.toThrow("already purchased");
  });

  it("rejects purchase of non-available lead", async () => {
    const purchasedLead = { ...mockLead, status: "purchased" };
    mockDb.getPerformerProfileByUserId.mockResolvedValue(mockProfile);
    mockDb.hasPerformerPurchasedLead.mockResolvedValue(false);
    mockDb.getLeadById.mockResolvedValue(purchasedLead);
    mockDb.transitionExpiredLeads.mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createAuthContext());
    await expect(
      caller.performer.purchaseLead({ leadId: 10, origin: "https://example.com" })
    ).rejects.toThrow("not available for purchase");
  });
});

describe("admin.performers", () => {
  it("lists performers (admin only)", async () => {
    const performers = [{ id: 1, businessName: "Test", status: "pending" }];
    mockDb.getAllPerformerProfiles.mockResolvedValue(performers);

    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.performers();

    expect(result).toEqual(performers);
  });

  it("rejects non-admin users", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    await expect(caller.admin.performers()).rejects.toThrow();
  });
});

describe("admin.approvePerformer", () => {
  it("approves a performer", async () => {
    mockDb.updatePerformerStatus.mockResolvedValue(undefined);

    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.approvePerformer({ id: 1 });

    expect(result.success).toBe(true);
    expect(mockDb.updatePerformerStatus).toHaveBeenCalledWith(1, "approved");
  });
});

describe("admin.analytics", () => {
  it("returns lead and revenue stats", async () => {
    mockDb.getLeadStats.mockResolvedValue({ total: 10, exclusive: 3, open: 5, purchased: 2 });
    mockDb.getRevenueStats.mockResolvedValue({ totalRevenue: 7500, totalPurchases: 5 });

    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.analytics();

    expect(result.leadStats.total).toBe(10);
    expect(result.revenueStats.totalRevenue).toBe(7500);
  });
});

describe("shared constants", () => {
  it("has correct exclusive window of 72 hours", () => {
    expect(EXCLUSIVE_WINDOW_MS).toBe(72 * 60 * 60 * 1000);
  });

  it("has correct default prices", () => {
    expect(DEFAULT_EXCLUSIVE_PRICE_CENTS).toBe(1000); // $10
    expect(DEFAULT_OPEN_PRICE_CENTS).toBe(500); // $5
  });
});
