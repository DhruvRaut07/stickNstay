import { describe, expect, it } from "vitest";
import { adminRedirect, firstIssue, orIlike, productSchema, safeAdminPath, searchTerm, settingsSchema } from "./admin-schemas";

describe("safeAdminPath", () => {
  it("keeps admin pages and filters", () => {
    expect(safeAdminPath("/admin/orders?status=new")).toBe("/admin/orders?status=new");
  });

  it.each(["https://evil.example", "//evil.example", "/shop", "/admin/../x", "javascript:alert(1)", undefined])(
    "rejects %s",
    (target) => {
      expect(safeAdminPath(target)).toBe("/admin");
    },
  );

  it("uses the supplied fallback", () => {
    expect(safeAdminPath("/nope", "/admin/orders")).toBe("/admin/orders");
  });
});

describe("search helpers", () => {
  it("keeps dots and @ so emails and order codes match", () => {
    expect(searchTerm("john.doe@ibsindia.org")).toBe("john.doe@ibsindia.org");
    expect(orIlike(["name", "email"], "a.b")).toBe('name.ilike."%a.b%",email.ilike."%a.b%"');
  });

  it("strips wildcards, quotes and backslashes that could break the filter", () => {
    expect(searchTerm('a%b*c"d\\e')).toBe("abcde");
  });

  it("trims and caps length", () => {
    expect(searchTerm("  x  ")).toBe("x");
    expect(searchTerm("y".repeat(100))).toHaveLength(40);
  });

  it("allows * in a redirect that carries a search term", () => {
    expect(adminRedirect("/admin/products?q=a*b", "Saved")).toBe("/admin/products?q=a*b&msg=Saved");
  });
});

const valid = {
  slug: "snacks-first",
  name: "Snacks First",
  description: "Priorities, sorted. Stick it on the fridge.",
  category_slug: "doodles-fun",
  image_url: "/products/shop/products/snacks-first.webp",
  sort: "7",
  active: "on",
};

describe("productSchema", () => {
  it("accepts a valid product and coerces sort and active", () => {
    const parsed = productSchema.parse(valid);
    expect(parsed.sort).toBe(7);
    expect(parsed.active).toBe(true);
  });

  it("treats a missing checkbox as inactive and a blank image as none", () => {
    const parsed = productSchema.parse({ ...valid, active: undefined, image_url: "  " });
    expect(parsed.active).toBe(false);
    expect(parsed.image_url).toBeUndefined();
  });

  it.each([
    ["bad slug", { slug: "Snacks First" }],
    ["short name", { name: "x" }],
    ["short description", { description: "too short" }],
    ["remote image", { image_url: "https://evil.example/a.webp" }],
    ["path traversal image", { image_url: "/products/../secret.webp" }],
    ["negative sort", { sort: "-1" }],
  ])("rejects %s with a readable message", (_label, patch) => {
    const result = productSchema.safeParse({ ...valid, ...patch });
    expect(result.success).toBe(false);
    if (!result.success) expect(firstIssue(result.error).length).toBeGreaterThan(3);
  });
});

describe("adminRedirect", () => {
  it("keeps filters and appends the message", () => {
    expect(adminRedirect("/admin?status=new&q=abc", "Saved.")).toBe("/admin?status=new&q=abc&msg=Saved.");
  });

  it("adds the first query param when there is none", () => {
    expect(adminRedirect("/admin/products", "Done")).toBe("/admin/products?msg=Done");
  });

  it("encodes the message", () => {
    expect(adminRedirect("/admin", "a b&c")).toBe("/admin?msg=a%20b%26c");
  });

  it.each(["https://evil.example", "//evil.example", "/shop", "/admin/../etc", undefined, 42])(
    "falls back for unsafe target %s",
    (target) => {
      expect(adminRedirect(target, "x")).toBe("/admin?msg=x");
    },
  );
});

describe("settingsSchema", () => {
  const ok = {
    daily_limit: "210",
    price_basic: "50",
    price_custom: "60",
    "price_custom_6x8.5": "55",
    "price_custom_18x4.5": "50",
    "price_custom_film-strip": "80",
  };

  it("reads a full form into numbers", () => {
    expect(settingsSchema.parse(ok)).toEqual({
      daily_limit: 210,
      price_basic: 50,
      price_custom: 60,
      "price_custom_6x8.5": 55,
      "price_custom_18x4.5": 50,
      "price_custom_film-strip": 80,
    });
  });

  it.each([
    ["daily_limit", "0"],
    ["daily_limit", "1001"],
    ["daily_limit", "2.5"],
    ["daily_limit", "abc"],
    ["daily_limit", ""],
    ["price_basic", "0"],
    ["price_custom", "10000"],
    ["price_custom_film-strip", "-5"],
  ])("rejects %s = %j", (key, value) => {
    expect(settingsSchema.safeParse({ ...ok, [key]: value }).success).toBe(false);
  });

  it("accepts the largest allowed limit", () => {
    expect(settingsSchema.safeParse({ ...ok, daily_limit: "1000" }).success).toBe(true);
  });

  it("needs every field", () => {
    const rest: Partial<typeof ok> = { ...ok };
    delete rest.price_basic;
    expect(settingsSchema.safeParse(rest).success).toBe(false);
  });
});
