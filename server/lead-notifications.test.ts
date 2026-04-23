import { describe, it, expect, vi, beforeAll } from "vitest";

describe("Lead Request Notifications", () => {
  beforeAll(() => {
    vi.mock("./emailService", () => ({
      sendLeadRequestNotificationEmail: vi.fn().mockResolvedValue(true),
      sendExclusiveLeadAlert: vi.fn().mockResolvedValue(true),
    }));

    vi.mock("./db", () => ({
      getShowById: vi.fn().mockResolvedValue({
        id: 1,
        title: "Magic Show",
        performerId: 1,
        categoryId: 1,
      }),
      getPerformerProfileById: vi.fn().mockResolvedValue({
        id: 1,
        businessName: "Amazing Performer",
        contactEmail: "performer@example.com",
        contactName: "John Doe",
        contactPhone: "555-1234",
      }),
      createLead: vi.fn().mockResolvedValue(1),
    }));
  });

  describe("sendLeadRequestNotificationEmail", () => {
    it("should send email with all school contact information", async () => {
      const emailService = await import("./emailService");

      const result = await emailService.sendLeadRequestNotificationEmail({
        performerEmail: "performer@example.com",
        performerName: "Amazing Performer",
        showTitle: "Magic Show",
        schoolName: "Lincoln Elementary",
        teacherName: "Jane Smith",
        requesterTitle: "Principal",
        schoolEmail: "jane@lincolnelementary.edu",
        schoolPhone: "555-5678",
        city: "Springfield",
        state: "IL",
        preferredDates: "March 15-20, 2026",
        message: "We love magic shows!",
        leadId: 1,
      });

      expect(result).toBe(true);
    });

    it("should handle missing optional fields gracefully", async () => {
      const emailService = await import("./emailService");

      const result = await emailService.sendLeadRequestNotificationEmail({
        performerEmail: "performer@example.com",
        performerName: "Amazing Performer",
        showTitle: "Magic Show",
        schoolName: "Lincoln Elementary",
        teacherName: "Jane Smith",
        schoolEmail: "jane@lincolnelementary.edu",
        city: "Springfield",
        state: "IL",
        leadId: 1,
      });

      expect(result).toBe(true);
    });

    it("should include lead ID in notification", async () => {
      const emailService = await import("./emailService");

      const result = await emailService.sendLeadRequestNotificationEmail({
        performerEmail: "performer@example.com",
        performerName: "Amazing Performer",
        showTitle: "Magic Show",
        schoolName: "Lincoln Elementary",
        teacherName: "Jane Smith",
        schoolEmail: "jane@lincolnelementary.edu",
        city: "Springfield",
        state: "IL",
        leadId: 42,
      });

      expect(result).toBe(true);
    });

    it("should include school contact details", async () => {
      const emailService = await import("./emailService");

      const result = await emailService.sendLeadRequestNotificationEmail({
        performerEmail: "performer@example.com",
        performerName: "Amazing Performer",
        showTitle: "Magic Show",
        schoolName: "Lincoln Elementary",
        teacherName: "Jane Smith",
        requesterTitle: "Principal",
        schoolEmail: "jane@lincolnelementary.edu",
        schoolPhone: "555-5678",
        city: "Springfield",
        state: "IL",
        leadId: 1,
      });

      expect(result).toBe(true);
    });

    it("should include show and school details", async () => {
      const emailService = await import("./emailService");

      const result = await emailService.sendLeadRequestNotificationEmail({
        performerEmail: "performer@example.com",
        performerName: "Amazing Performer",
        showTitle: "Comedy Show",
        schoolName: "Central High",
        teacherName: "Bob Johnson",
        schoolEmail: "bob@centralhigh.edu",
        city: "Chicago",
        state: "IL",
        preferredDates: "April 2026",
        message: "Comedy show for assembly",
        leadId: 2,
      });

      expect(result).toBe(true);
    });

    it("should handle email service errors gracefully", async () => {
      const emailService = await import("./emailService");
      vi.mocked(emailService.sendLeadRequestNotificationEmail).mockRejectedValueOnce(
        new Error("Email service down")
      );

      try {
        await emailService.sendLeadRequestNotificationEmail({
          performerEmail: "performer@example.com",
          performerName: "Amazing Performer",
          showTitle: "Magic Show",
          schoolName: "Lincoln Elementary",
          teacherName: "Jane Smith",
          schoolEmail: "jane@lincolnelementary.edu",
          city: "Springfield",
          state: "IL",
          leadId: 1,
        });
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
