import { projects } from "#site/content";
import { expect, test } from "@playwright/test";
import { featuredProject, sortByDate } from "@/lib/dates";

// Expectations come from the generated content, so the tests keep working as content changes.
test("lists all projects newest first, each with its tags", async ({
  page,
}) => {
  await page.goto("/projects");
  const sorted = sortByDate(projects);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    sorted.map((p) => p.title),
  );
  for (const project of sorted) {
    await expect(
      page
        .getByRole("list", { name: `${project.title} tags` })
        .getByRole("listitem"),
    ).toHaveText(project.tags);
  }
});

test("shows three equally sized projects per row on wide screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/projects");
  const boxes = await Promise.all(
    sortByDate(projects).map((p) =>
      page.getByRole("img", { name: p.coverAlt }).boundingBox(),
    ),
  );
  const [first] = boxes;
  if (!first) throw new Error("Expected at least one project in content/");
  for (const [index, box] of boxes.entries()) {
    const rowStart = boxes[index - (index % 3)];
    if (!box || !rowStart) throw new Error(`Cover ${index} is not visible`);
    expect(box.width).toBeCloseTo(first.width, 0);
    expect(box.height).toBeCloseTo(first.height, 0);
    expect(box.y).toBeCloseTo(rowStart.y, 0);
  }
});

test("opens a case study from the grid, showing its tags", async ({ page }) => {
  const [project] = projects;
  if (!project) throw new Error("Expected at least one project in content/");
  await page.goto("/projects");
  await page.getByRole("link", { name: project.title }).click();
  await expect(page).toHaveURL(`/projects/${project.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    project.title,
  );
  await expect(
    page.getByRole("list", { name: "Tags" }).getByRole("listitem"),
  ).toHaveText(project.tags);
});

test.describe("old category URLs redirect", () => {
  const [project] = projects;
  if (!project) throw new Error("Expected at least one project in content/");

  for (const [from, to] of [
    [`/projects/software/${project.slug}`, `/projects/${project.slug}`],
    ["/projects/music", "/projects"],
  ] as const) {
    test(`from ${from}`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(to);
    });
  }
});

test.describe("the landing page links to the featured project", () => {
  const featured = featuredProject(projects);
  if (!featured) throw new Error("Expected at least one project in content/");

  // The text link and the cover area, which is named by its caption.
  for (const name of ["Featured project", featured.title]) {
    test(`through "${name}"`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("link", { name, exact: true }).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        featured.title,
      );
    });
  }

  test("inverts the blurred backdrop only for a light cover", async ({
    page,
  }) => {
    await page.goto("/");
    // The first image in the cover link is the blurred backdrop.
    const backdrop = page
      .getByRole("link", { name: featured.title, exact: true })
      .locator("img")
      .first();
    await expect(backdrop).toHaveCSS(
      "filter",
      featured.lightCover ? /invert\(1\)/ : /^blur\([^)]*\)$/,
    );
  });
});

test.describe("case study images open in a zoomable dialog", () => {
  const project = projects.find((p) => p.slug === "process-intervals");
  if (!project) throw new Error("Expected the process-intervals case study");

  // The cover is a next/image child, the diagram a Markdown image inside a <p>.
  for (const [image, name] of [
    ["the cover", project.coverAlt],
    ["a Markdown image", /^Diagram of one span/],
  ] as const) {
    test(`from ${image}`, async ({ page }) => {
      await page.goto(`/projects/${project.slug}`);

      await page.getByRole("link", { name }).click();
      const dialog = page.getByRole("dialog", { name });
      await expect(dialog).toBeVisible();

      await dialog.getByRole("button", { name: "Zoom in" }).click();
      await expect(
        dialog.getByRole("button", { name: "Zoom out" }),
      ).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    });
  }
});

// Unknown projects render on demand and stream, so the first response can be a 200.
// What matters is that visitors see the not-found page and that it is marked noindex.
test("shows the not-found page for unknown projects", async ({ page }) => {
  await page.goto("/projects/unknown");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test.describe("a project with a private repository says so instead of linking it", () => {
  for (const project of projects.filter((p) => p.privateRepo)) {
    test(project.title, async ({ page }) => {
      await page.goto(`/projects/${project.slug}`);
      await expect(
        page.getByText("Private ahead of a commercial release"),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "View repository" }),
      ).toHaveCount(0);
    });
  }
});
