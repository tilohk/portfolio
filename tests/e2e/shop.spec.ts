import { projects } from "#site/content";
import { expect, test } from "@playwright/test";
import { forSale, formatPrice } from "@/lib/shop";

// Expectations come from the generated content, so the tests keep working as products change.
const products = forSale(projects);

test("the shop lists every product for sale with its price", async ({
  page,
}) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    products.map((p) => p.title),
  );
  for (const product of products) {
    await expect(page.getByRole("link", { name: product.title })).toContainText(
      formatPrice(product.shop.price),
    );
  }
});

test.describe("a product page shows its price", () => {
  for (const product of products) {
    test(product.title, async ({ page }) => {
      await page.goto(`/projects/${product.slug}`);
      await expect(
        page.getByText(formatPrice(product.shop.price)),
      ).toBeVisible();
      const buy = page.getByRole("link", { name: `Buy ${product.title}` });
      if (product.shop.checkout) {
        await expect(buy).toHaveAttribute("href", product.shop.checkout);
      } else {
        await expect(buy).toHaveCount(0);
        await expect(page.getByText("Coming soon")).toBeVisible();
      }
    });
  }
});

test("a project that is not for sale shows no price", async ({ page }) => {
  const free = projects.find((p) => !p.shop);
  if (!free) throw new Error("Expected at least one project not for sale");
  await page.goto(`/projects/${free.slug}`);
  await expect(page.getByText("Price", { exact: true })).toHaveCount(0);
});
