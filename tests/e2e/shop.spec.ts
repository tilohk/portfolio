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

// Runs for every demo once a project lists one in its frontmatter.
test.describe("a project's audio demos can be played", () => {
  for (const project of projects.filter((p) => p.demos.length > 0)) {
    test(project.title, async ({ page, request }) => {
      await page.goto(`/projects/${project.slug}`);
      await expect(page.getByRole("heading", { name: "Demos" })).toBeVisible();
      for (const demo of project.demos) {
        const player = page.getByLabel(demo.title);
        await expect(player).toHaveAttribute("controls", "");
        expect((await request.get(demo.file)).ok()).toBe(true);
      }
    });
  }
});

test("a project without demos shows no demo section", async ({ page }) => {
  const silent = projects.find((p) => p.demos.length === 0);
  if (!silent) throw new Error("Expected at least one project without demos");
  await page.goto(`/projects/${silent.slug}`);
  await expect(page.getByRole("heading", { name: "Demos" })).toHaveCount(0);
});
