import { describe, expect, it } from "vitest";
import {
  GOOGLE_REVIEWS,
  GOOGLE_REVIEW_COUNT,
} from "@/components/GoogleReviewsSection";

describe("Google reviews shown on the site", () => {
  it("includes Ryan Kaplan's review", () => {
    expect(GOOGLE_REVIEWS.some((r) => r.name === "Ryan M. Kaplan")).toBe(true);
  });

  // Google reports averageRating 5 and totalReviewCount 5 for the listing;
  // the site shows the client reviews, so the stated total is Google's number.
  it("states the review total Google reports for the listing", () => {
    expect(GOOGLE_REVIEW_COUNT).toBe(5);
  });
});
