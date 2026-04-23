import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getPerformerProfileByUserId: vi.fn(),
  getShowById: vi.fn(),
  updateShow: vi.fn(),
  updatePerformerProfile: vi.fn(),
}));

// Mock storage module
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/test-photo.jpg", key: "test-key" }),
}));

import * as db from "./db";
import * as storage from "./storage";

function createAuthContext(userId = 1): TrpcContext {
  return {
    user: {
      id: userId,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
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

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("upload.showPhoto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.showPhoto({
        showId: 1,
        fileName: "test.jpg",
        fileData: "base64data",
        contentType: "image/jpeg",
      })
    ).rejects.toThrow();
  });

  it("rejects users without a performer profile", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.showPhoto({
        showId: 1,
        fileName: "test.jpg",
        fileData: "base64data",
        contentType: "image/jpeg",
      })
    ).rejects.toThrow("Create a performer profile first");
  });

  it("rejects uploading to another performer's show", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue({
      id: 1, userId: 1, businessName: "Test", contactName: "Test",
      contactEmail: "test@test.com", contactPhone: null, bio: null,
      website: null, photoUrl: null, status: "approved",
      rejectionReason: null, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.getShowById).mockResolvedValue({
      id: 1, performerId: 999, // different performer
      title: "Test Show", slug: "test-show", description: null,
      categoryId: 1, gradeLevel: "all", states: null,
      travelRadius: null, setupRequirements: null, duration: null,
      youtubeVideoUrl: null, photoUrls: null, isActive: true,
      createdAt: new Date(), updatedAt: new Date(),
    } as any);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.showPhoto({
        showId: 1,
        fileName: "test.jpg",
        fileData: "base64data",
        contentType: "image/jpeg",
      })
    ).rejects.toThrow("You can only upload photos to your own shows");
  });

  it("successfully uploads a photo and appends to photoUrls", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue({
      id: 1, userId: 1, businessName: "Test", contactName: "Test",
      contactEmail: "test@test.com", contactPhone: null, bio: null,
      website: null, photoUrl: null, status: "approved",
      rejectionReason: null, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.getShowById).mockResolvedValue({
      id: 1, performerId: 1,
      title: "Test Show", slug: "test-show", description: null,
      categoryId: 1, gradeLevel: "all", states: null,
      travelRadius: null, setupRequirements: null, duration: null,
      youtubeVideoUrl: null, photoUrls: ["https://existing.com/photo1.jpg"],
      isActive: true, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.updateShow).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.upload.showPhoto({
      showId: 1,
      fileName: "test.jpg",
      fileData: "aGVsbG8=", // "hello" in base64
      contentType: "image/jpeg",
    });

    expect(result.url).toBe("https://cdn.example.com/test-photo.jpg");
    expect(result.photoUrls).toHaveLength(2);
    expect(result.photoUrls[0]).toBe("https://existing.com/photo1.jpg");
    expect(result.photoUrls[1]).toBe("https://cdn.example.com/test-photo.jpg");
    expect(db.updateShow).toHaveBeenCalledWith(1, {
      photoUrls: ["https://existing.com/photo1.jpg", "https://cdn.example.com/test-photo.jpg"],
    });
  });

  it("handles shows with null photoUrls", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue({
      id: 1, userId: 1, businessName: "Test", contactName: "Test",
      contactEmail: "test@test.com", contactPhone: null, bio: null,
      website: null, photoUrl: null, status: "approved",
      rejectionReason: null, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.getShowById).mockResolvedValue({
      id: 1, performerId: 1,
      title: "Test Show", slug: "test-show", description: null,
      categoryId: 1, gradeLevel: "all", states: null,
      travelRadius: null, setupRequirements: null, duration: null,
      youtubeVideoUrl: null, photoUrls: null,
      isActive: true, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.updateShow).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.upload.showPhoto({
      showId: 1,
      fileName: "first.png",
      fileData: "aGVsbG8=",
      contentType: "image/png",
    });

    expect(result.photoUrls).toHaveLength(1);
    expect(result.photoUrls[0]).toBe("https://cdn.example.com/test-photo.jpg");
  });
});

describe("upload.deleteShowPhoto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("removes a photo from the show's photoUrls", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue({
      id: 1, userId: 1, businessName: "Test", contactName: "Test",
      contactEmail: "test@test.com", contactPhone: null, bio: null,
      website: null, photoUrl: null, status: "approved",
      rejectionReason: null, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.getShowById).mockResolvedValue({
      id: 1, performerId: 1,
      title: "Test Show", slug: "test-show", description: null,
      categoryId: 1, gradeLevel: "all", states: null,
      travelRadius: null, setupRequirements: null, duration: null,
      youtubeVideoUrl: null,
      photoUrls: ["https://cdn.example.com/photo1.jpg", "https://cdn.example.com/photo2.jpg"],
      isActive: true, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.updateShow).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.upload.uploadShowImage({
      showId: 1,
      imageUrl: "https://cdn.example.com/photo1.jpg",
    });

    expect(result.photoUrls).toHaveLength(1);
    expect(result.photoUrls[0]).toBe("https://cdn.example.com/photo2.jpg");
  });
});

describe("upload.profilePhoto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects users without a performer profile", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.profilePhoto({
        fileName: "avatar.jpg",
        fileData: "base64data",
        contentType: "image/jpeg",
      })
    ).rejects.toThrow("Create a performer profile first");
  });

  it("successfully uploads a profile photo", async () => {
    vi.mocked(db.getPerformerProfileByUserId).mockResolvedValue({
      id: 1, userId: 1, businessName: "Test", contactName: "Test",
      contactEmail: "test@test.com", contactPhone: null, bio: null,
      website: null, photoUrl: null, status: "approved",
      rejectionReason: null, createdAt: new Date(), updatedAt: new Date(),
    } as any);

    vi.mocked(db.updatePerformerProfile).mockResolvedValue(undefined);

    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.upload.profilePhoto({
      fileName: "avatar.jpg",
      fileData: "aGVsbG8=",
      contentType: "image/jpeg",
    });

    expect(result.url).toBe("https://cdn.example.com/test-photo.jpg");
    expect(db.updatePerformerProfile).toHaveBeenCalledWith(1, {
      photoUrl: "https://cdn.example.com/test-photo.jpg",
    });
  });
});
