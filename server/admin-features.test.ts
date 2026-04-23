import { describe, expect, it, vi } from "vitest";

// Mock db module
vi.mock("./db", () => ({
  getAllUsers: vi.fn().mockResolvedValue([
    { id: 1, openId: "owner-1", name: "Admin User", email: "admin@test.com", role: "admin", lastSignedIn: new Date(), createdAt: new Date(), updatedAt: new Date() },
    { id: 2, openId: "user-2", name: "Regular User", email: "user@test.com", role: "user", lastSignedIn: new Date(), createdAt: new Date(), updatedAt: new Date() },
  ]),
  getUserCount: vi.fn().mockResolvedValue(2),
  getUserById: vi.fn().mockImplementation(async (id: number) => {
    if (id === 1) return { id: 1, openId: "owner-1", name: "Admin User", email: "admin@test.com", role: "admin" };
    if (id === 2) return { id: 2, openId: "user-2", name: "Regular User", email: "user@test.com", role: "user" };
    return undefined;
  }),
  updateUserRole: vi.fn().mockResolvedValue(undefined),
  getPerformerEmailList: vi.fn().mockResolvedValue([
    { businessName: "Amazing Shows", contactName: "John Doe", contactEmail: "john@shows.com" },
    { businessName: "Fun Times", contactName: "Jane Smith", contactEmail: "jane@fun.com" },
  ]),
  getSchoolEmailList: vi.fn().mockResolvedValue([
    { contactName: "Mrs. Johnson", requesterTitle: "Teacher", schoolName: "Lincoln Elementary", email: "johnson@school.edu", city: "Austin", state: "TX" },
    { contactName: "Mr. Brown", requesterTitle: "Principal", schoolName: "Oak Middle School", email: "brown@school.edu", city: "Dallas", state: "TX" },
    { contactName: "Mrs. Johnson", requesterTitle: "Teacher", schoolName: "Lincoln Elementary", email: "johnson@school.edu", city: "Austin", state: "TX" },
  ]),
}));

// Mock other dependencies
vi.mock("./_core/notification", () => ({ notifyOwner: vi.fn().mockResolvedValue(true) }));
vi.mock("./emailService", () => ({
  sendNewLeadAlert: vi.fn().mockResolvedValue(undefined),
  sendOpenLeadAlerts: vi.fn().mockResolvedValue(undefined),
  sendPurchaseConfirmation: vi.fn().mockResolvedValue(undefined),
  sendApprovalEmail: vi.fn().mockResolvedValue(true),
  sendPerformerTipsEmail: vi.fn().mockResolvedValue(true),
}));
vi.mock("./storage", () => ({ storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/test.jpg", key: "test.jpg" }) }));

import type { TrpcContext } from "./_core/context";

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-1",
      email: "admin@test.com",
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

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "user-2",
      email: "user@test.com",
      name: "User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("Admin Email Lists", () => {
  it("returns performer email list for admin users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.performerEmails();
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("businessName");
    expect(result[0]).toHaveProperty("contactEmail");
  });

  it("returns deduplicated school email list for admin users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.schoolEmails();
    // Should be deduplicated from 3 to 2
    expect(result).toHaveLength(2);
    expect(result[0]).toHaveProperty("schoolName");
    expect(result[0]).toHaveProperty("email");
  });

  it("denies email list access to non-admin users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.admin.performerEmails()).rejects.toThrow();
    await expect(caller.admin.schoolEmails()).rejects.toThrow();
  });
});

describe("Admin User Management", () => {
  it("returns user list for admin users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.users();
    expect(result.users).toHaveLength(2);
    expect(result.total).toBe(2);
  });

  it("denies user list access to non-admin users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.admin.users()).rejects.toThrow();
  });

  it("allows admin to promote a user", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.admin.promoteToAdmin({ userId: 2 });
    expect(result.success).toBe(true);
  });

  it("prevents non-admin from promoting users", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.admin.promoteToAdmin({ userId: 2 })).rejects.toThrow();
  });

  it("prevents admin from demoting themselves", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAdminContext());
    await expect(caller.admin.demoteFromAdmin({ userId: 1 })).rejects.toThrow(/Cannot demote yourself/);
  });
});
