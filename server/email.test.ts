import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock the db module
vi.mock("./db", () => ({
  getLeadById: vi.fn(),
  getShowById: vi.fn(),
  getPerformerProfileById: vi.fn(),
  getPerformersByCategory: vi.fn(),
  getCategoryById: vi.fn(),
  getPerformersInCategory: vi.fn(),
  markLeadNotifiedPerformer: vi.fn(),
  markLeadNotifiedCategory: vi.fn(),
  getLeadPurchasesByLeadId: vi.fn(),
  getUnnotifiedExclusiveLeads: vi.fn().mockResolvedValue([]),
  getUnnotifiedOpenLeads: vi.fn().mockResolvedValue([]),
  transitionExpiredLeadsWithIds: vi.fn().mockResolvedValue([]),
  createPaymentToken: vi.fn().mockResolvedValue("test-token-123"),
}));

describe("Email Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Email Templates", () => {
    it("exclusive lead alert should NOT include school name, teacher name, email, or phone", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      (db.getLeadById as any).mockResolvedValue({
        id: 1,
        showId: 10,
        performerId: 5,
        teacherName: "Mrs. Johnson",
        schoolName: "Lincoln Elementary",
        email: "johnson@school.edu",
        phone: "555-1234",
        city: "Austin",
        state: "TX",
        message: "Looking for a STEM show",
        status: "exclusive",
        exclusivePrice: 1000,
        openPrice: 500,
        exclusiveExpiresAt: Date.now() + 72 * 60 * 60 * 1000,
        categoryId: 1,
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "The Science of Wow",
        categoryId: 1,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Amazing Shows",
        contactName: "John Amazing",
        contactEmail: "performer@example.com",
      });

      (db.createPaymentToken as any).mockResolvedValue("test-token-123");

      const { sendExclusiveLeadAlert } = await import("./emailService");
      await sendExclusiveLeadAlert(1);

      // Verify notifyOwner was called
      expect(notification.notifyOwner).toHaveBeenCalled();
      const call = (notification.notifyOwner as any).mock.calls[0][0];

      // Content should include show name, city, state, and notes
      expect(call.content).toContain("The Science of Wow");
      expect(call.content).toContain("Austin");
      expect(call.content).toContain("TX");
      expect(call.content).toContain("Looking for a STEM show");

      // Content should NOT include identifying school/teacher info
      expect(call.content).not.toContain("Mrs. Johnson");
      expect(call.content).not.toContain("Lincoln Elementary");
      expect(call.content).not.toContain("johnson@school.edu");
      expect(call.content).not.toContain("555-1234");
    });

    it("open lead alert should NOT include school name, teacher name, email, or phone", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      (db.getLeadById as any).mockResolvedValue({
        id: 2,
        showId: 10,
        performerId: 5,
        teacherName: "Mr. Smith",
        schoolName: "Oak Ridge High",
        email: "smith@school.edu",
        phone: "555-5678",
        city: "Dallas",
        state: "TX",
        message: "Need anti-bullying program",
        status: "open",
        categoryId: 2,
        exclusivePrice: 1000,
        openPrice: 500,
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "Stand Up, Speak Out",
        categoryId: 2,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Amazing Shows",
        contactName: "John Amazing",
        contactEmail: "performer@example.com",
      });

      (db.getCategoryById as any).mockResolvedValue({ id: 2, name: "Anti-Bullying" });

      (db.getPerformersInCategory as any).mockResolvedValue([
        { id: 6, userId: 101, businessName: "Other Performer", contactName: "Other Person", contactEmail: "other@example.com" },
        { id: 7, userId: 102, businessName: "Third Performer", contactName: "Third Person", contactEmail: "third@example.com" },
      ]);

      const { sendOpenLeadAlerts } = await import("./emailService");
      await sendOpenLeadAlerts(2);

      // Verify notifyOwner was called (once per category performer)
      expect(notification.notifyOwner).toHaveBeenCalled();

      // Check each call's content
      for (const call of (notification.notifyOwner as any).mock.calls) {
        const content = call[0].content;
        // Should include show info
        expect(content).toContain("Stand Up, Speak Out");
        expect(content).toContain("Dallas");
        expect(content).toContain("TX");

        // Should NOT include identifying info
        expect(content).not.toContain("Mr. Smith");
        expect(content).not.toContain("Oak Ridge High");
        expect(content).not.toContain("smith@school.edu");
        expect(content).not.toContain("555-5678");
      }
    });

    it("purchase confirmation SHOULD include full contact info", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      (db.getLeadById as any).mockResolvedValue({
        id: 3,
        showId: 10,
        performerId: 5,
        teacherName: "Mrs. Davis",
        schoolName: "Maple Elementary",
        email: "davis@school.edu",
        phone: "555-9999",
        city: "Houston",
        state: "TX",
        message: "Interested in character education",
        preferredDates: "March 15-20",
        status: "purchased",
        categoryId: 3,
        exclusivePrice: 1000,
        openPrice: 500,
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "Character Counts",
        categoryId: 3,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Amazing Shows",
        contactName: "John Amazing",
        contactEmail: "performer@example.com",
      });

      const { sendPurchaseConfirmation } = await import("./emailService");
      await sendPurchaseConfirmation(3, 5, 1000);

      expect(notification.notifyOwner).toHaveBeenCalled();
      const call = (notification.notifyOwner as any).mock.calls[0][0];

      // Purchase confirmation SHOULD include all contact info
      expect(call.content).toContain("Mrs. Davis");
      expect(call.content).toContain("Maple Elementary");
      expect(call.content).toContain("davis@school.edu");
      expect(call.content).toContain("555-9999");
      expect(call.content).toContain("Houston");
      expect(call.content).toContain("TX");
      expect(call.content).toContain("March 15-20");
    });
  });

  describe("Lead Lifecycle Email Flow", () => {
    it("should mark lead as notified after sending exclusive alert", async () => {
      const db = await import("./db");

      (db.getLeadById as any).mockResolvedValue({
        id: 4,
        showId: 10,
        performerId: 5,
        city: "Chicago",
        state: "IL",
        message: "Need a show",
        status: "exclusive",
        exclusivePrice: 1000,
        openPrice: 500,
        exclusiveExpiresAt: Date.now() + 72 * 60 * 60 * 1000,
        categoryId: 1,
        teacherName: "Test",
        schoolName: "Test School",
        email: "test@test.com",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "Test Show",
        categoryId: 1,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Test Performer",
        contactName: "Test Person",
        contactEmail: "test@example.com",
      });

      const { sendExclusiveLeadAlert } = await import("./emailService");
      await sendExclusiveLeadAlert(4);

      expect(db.markLeadNotifiedPerformer).toHaveBeenCalledWith(4);
    });

    it("should mark lead as category-notified after sending open alerts", async () => {
      const db = await import("./db");

      (db.getLeadById as any).mockResolvedValue({
        id: 5,
        showId: 10,
        performerId: 5,
        city: "Miami",
        state: "FL",
        message: "Looking for comedy show",
        status: "open",
        categoryId: 4,
        exclusivePrice: 1000,
        openPrice: 500,
        teacherName: "Test",
        schoolName: "Test School",
        email: "test@test.com",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "Laugh & Learn",
        categoryId: 4,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Original Performer",
        contactName: "Original Person",
        contactEmail: "original@example.com",
      });

      (db.getCategoryById as any).mockResolvedValue({ id: 4, name: "Comedy/Magic" });

      (db.getPerformersInCategory as any).mockResolvedValue([
        { id: 8, userId: 103, businessName: "Comedy Pro", contactName: "Comedy Person", contactEmail: "comedy@example.com" },
      ]);

      const { sendOpenLeadAlerts } = await import("./emailService");
      await sendOpenLeadAlerts(5);

      expect(db.markLeadNotifiedCategory).toHaveBeenCalledWith(5);
    });

    it("exclusive alert should include payment link", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      (db.getLeadById as any).mockResolvedValue({
        id: 6,
        showId: 10,
        performerId: 5,
        city: "Denver",
        state: "CO",
        message: "History show needed",
        status: "exclusive",
        exclusivePrice: 1000,
        openPrice: 500,
        exclusiveExpiresAt: Date.now() + 72 * 60 * 60 * 1000,
        categoryId: 5,
        teacherName: "Test",
        schoolName: "Test School",
        email: "test@test.com",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "History Alive",
        categoryId: 5,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "History Performer",
        contactName: "History Person",
        contactEmail: "history@example.com",
      });

      const { sendExclusiveLeadAlert } = await import("./emailService");
      await sendExclusiveLeadAlert(6);

      const call = (notification.notifyOwner as any).mock.calls[0][0];
      // Should include a link to the checkout page with payment token
      expect(call.content).toContain("/checkout");
      expect(call.content).toContain("token=");
    });

    it("open alert should mention the reduced $5 price", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      (db.getLeadById as any).mockResolvedValue({
        id: 7,
        showId: 10,
        performerId: 5,
        city: "Seattle",
        state: "WA",
        message: "STEM assembly",
        status: "open",
        categoryId: 1,
        exclusivePrice: 1000,
        openPrice: 500,
        teacherName: "Test",
        schoolName: "Test School",
        email: "test@test.com",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 10,
        title: "Science Fun",
        categoryId: 1,
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 5,
        userId: 100,
        businessName: "Original Performer",
        contactName: "Original Person",
        contactEmail: "original@example.com",
      });

      (db.getCategoryById as any).mockResolvedValue({ id: 1, name: "STEM" });

      (db.getPerformersInCategory as any).mockResolvedValue([
        { id: 9, userId: 104, businessName: "STEM Pro", contactName: "STEM Person", contactEmail: "stem@example.com" },
      ]);

      const { sendOpenLeadAlerts } = await import("./emailService");
      await sendOpenLeadAlerts(7);

      const call = (notification.notifyOwner as any).mock.calls[0][0];
      expect(call.content).toContain("$5");
    });
  });
});


  describe("Purchase Receipt Email", () => {
    it("should send receipt with transaction details", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      vi.clearAllMocks();

      (db.getLeadById as any).mockResolvedValue({
        id: 8,
        showId: 11,
        performerId: 6,
        city: "Boston",
        state: "MA",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 11,
        title: "Math Magic",
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 6,
        contactName: "Alice Wonder",
        businessName: "Wonder Shows",
      });

      const { sendPurchaseReceipt } = await import("./emailService");
      await sendPurchaseReceipt(8, 6, 1000, "cs_test_a1b2c3d4e5f6g7h8");

      expect(notification.notifyOwner).toHaveBeenCalled();
      const call = (notification.notifyOwner as any).mock.calls[(notification.notifyOwner as any).mock.calls.length - 1][0];

      expect(call.title).toContain("Purchase Receipt");
      expect(call.content).toContain("Math Magic");
      expect(call.content).toContain("Boston");
      expect(call.content).toContain("MA");
      expect(call.content).toContain("$10.00");
      expect(call.content).toContain("CS_TEST_A1B2"); // First 12 chars of session ID
      expect(call.content).toContain("separate email");
    });

    it("should format $5 amount correctly", async () => {
      const db = await import("./db");
      const notification = await import("./_core/notification");

      vi.clearAllMocks();

      (db.getLeadById as any).mockResolvedValue({
        id: 9,
        showId: 12,
        performerId: 7,
        city: "Denver",
        state: "CO",
      });

      (db.getShowById as any).mockResolvedValue({
        id: 12,
        title: "Comedy Show",
      });

      (db.getPerformerProfileById as any).mockResolvedValue({
        id: 7,
        contactName: "Bob Funny",
        businessName: "Funny Business",
      });

      const { sendPurchaseReceipt } = await import("./emailService");
      await sendPurchaseReceipt(9, 7, 500, "cs_test_xyz123");

      expect(notification.notifyOwner).toHaveBeenCalled();
      const call = (notification.notifyOwner as any).mock.calls[(notification.notifyOwner as any).mock.calls.length - 1][0];

      expect(call.content).toContain("$5.00");
    });
  });
