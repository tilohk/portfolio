import { products } from "#site/content";
import { expect, test } from "@playwright/test";
import { sortByDate } from "@/lib/dates";
import { formatPrice } from "@/lib/shop";

// Expectations come from the generated content, so the tests keep working as products change.

test("the shop lists every product newest first, with its price if set", async ({
  page,
}) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    sortByDate(products).map((p) => p.title),
  );
  for (const product of products) {
    const link = page.getByRole("link", { name: product.title });
    if (product.price) {
      await expect(link).toContainText(formatPrice(product.price));
    } else {
      await expect(link).not.toContainText("€");
    }
    await expect(link).toHaveAttribute("href", `/shop/${product.slug}`);
  }
});

test("products are not listed as projects", async ({ page }) => {
  await page.goto("/projects");
  for (const product of products) {
    await expect(page.getByRole("link", { name: product.title })).toHaveCount(
      0,
    );
  }
});

test.describe("a product page shows price, features and installation", () => {
  for (const product of products) {
    test(product.title, async ({ page }) => {
      await page.goto(`/shop/${product.slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: product.title }),
      ).toBeVisible();
      if (product.price) {
        await expect(page.getByText(formatPrice(product.price))).toBeVisible();
      } else {
        await expect(page.getByText(/€\d/)).toHaveCount(0);
      }
      for (const name of ["Features", "Installation", "System requirements"]) {
        await expect(page.getByRole("heading", { name })).toBeVisible();
      }
      const buy = page.getByRole("link", { name: `Buy ${product.title}` });
      if (product.price && product.checkout) {
        await expect(buy).toHaveAttribute("href", product.checkout);
      } else {
        await expect(buy).toHaveCount(0);
        await expect(
          page.getByText("Coming soon", { exact: true }),
        ).toBeVisible();
      }
    });
  }
});

// Runs for every demo once a product lists one in its frontmatter.
test.describe("a product's audio demos can be played", () => {
  for (const product of products.filter((p) => p.demos.length > 0)) {
    test(product.title, async ({ page, request }) => {
      await page.goto(`/shop/${product.slug}`);
      await expect(page.getByRole("heading", { name: "Demos" })).toBeVisible();
      for (const demo of product.demos) {
        await expect(page.getByLabel(demo.title)).toHaveAttribute(
          "controls",
          "",
        );
        expect((await request.get(demo.file)).ok()).toBe(true);
      }
    });
  }
});

test("a product without demos shows no demo section", async ({ page }) => {
  const silent = products.find((p) => p.demos.length === 0);
  test.skip(!silent, "every product has demos");
  await page.goto(`/shop/${silent?.slug}`);
  await expect(page.getByRole("heading", { name: "Demos" })).toHaveCount(0);
});

test.describe("old project URLs redirect to the shop", () => {
  for (const product of products) {
    test(product.title, async ({ page }) => {
      await page.goto(`/projects/${product.slug}`);
      await expect(page).toHaveURL(`/shop/${product.slug}`);
    });
  }
});
