import { posts, products, projects } from "#site/content";
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  const pages = [
    "",
    "/about",
    "/projects",
    "/shop",
    "/journal",
    "/resume",
    "/contact",
  ];

  return [
    ...pages.map((path) => ({ url: `${origin}${path}` })),
    ...projects.map((p) => ({
      url: `${origin}/projects/${p.slug}`,
      lastModified: p.date,
    })),
    ...products.map((p) => ({
      url: `${origin}/shop/${p.slug}`,
      lastModified: p.date,
    })),
    ...posts.map((p) => ({
      url: `${origin}/journal/${p.slug}`,
      lastModified: p.date,
    })),
  ];
}
