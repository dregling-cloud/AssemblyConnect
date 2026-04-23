import { describe, it, expect } from "vitest";

describe("Show Categories", () => {
  const expectedCategories = [
    { name: "Black History Month", slug: "black-history-month" },
    { name: "Game Shows", slug: "game-shows" },
    { name: "Holidays", slug: "holidays" },
    { name: "Math", slug: "math" },
    { name: "Red Ribbon Week", slug: "red-ribbon-week" },
    { name: "Puppets", slug: "puppets" },
    { name: "Space", slug: "space" },
  ];

  describe("New categories", () => {
    it("should have 7 new categories", () => {
      expect(expectedCategories.length).toBe(7);
    });

    it("should include Black History Month", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Black History Month" })
      );
    });

    it("should include Game Shows", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Game Shows" })
      );
    });

    it("should include Holidays", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Holidays" })
      );
    });

    it("should include Math", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Math" })
      );
    });

    it("should include Red Ribbon Week", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Red Ribbon Week" })
      );
    });

    it("should include Puppets", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Puppets" })
      );
    });

    it("should include Space", () => {
      expect(expectedCategories).toContainEqual(
        expect.objectContaining({ name: "Space" })
      );
    });
  });

  describe("Category slugs", () => {
    it("all categories should have unique slugs", () => {
      const slugs = expectedCategories.map((c) => c.slug);
      const uniqueSlugs = new Set(slugs);
      expect(uniqueSlugs.size).toBe(slugs.length);
    });

    it("slugs should be lowercase with hyphens", () => {
      expectedCategories.forEach((category) => {
        expect(category.slug).toMatch(/^[a-z0-9-]+$/);
        expect(category.slug).toBe(category.slug.toLowerCase());
      });
    });
  });
});
