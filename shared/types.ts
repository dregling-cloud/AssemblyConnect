/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming"
] as const;

export const GRADE_LEVELS = [
  { value: "pre-k", label: "Pre-K" },
  { value: "k-5", label: "K-5 Elementary" },
  { value: "middle", label: "Middle School" },
  { value: "high", label: "High School" },
  { value: "all", label: "All Grades" },
] as const;

export const LEAD_STATUSES = ["exclusive", "open", "purchased", "expired"] as const;
export const PERFORMER_STATUSES = ["pending", "approved", "rejected"] as const;

export const EXCLUSIVE_WINDOW_MS = 72 * 60 * 60 * 1000; // 72 hours in ms
export const DEFAULT_EXCLUSIVE_PRICE_CENTS = 1000; // $10
export const DEFAULT_OPEN_PRICE_CENTS = 500; // $5
