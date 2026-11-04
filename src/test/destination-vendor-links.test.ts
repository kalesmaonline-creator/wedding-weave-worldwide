import { describe, expect, it } from "vitest";
import { DESTINATION_CATEGORIES } from "@/lib/destination-weddings";
import { VENDOR_CATEGORY_LINKS } from "@/lib/vendor-category-links";

describe("Destination wedding directory filters", () => {
  it.each([
    ["venue", 2], ["photography", 0], ["wedding-transport", 16],
    ["wedding-planner", 14], ["music", 1],
  ])("%s selects its existing category %s", (slug, index) => {
    expect(DESTINATION_CATEGORIES.some(category => category.cat === slug)).toBe(true);
    expect(VENDOR_CATEGORY_LINKS[slug]).toBe(index);
  });
});