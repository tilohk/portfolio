import { projects } from "#site/content";
import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { ProjectGrid } from "@/components/project/project-grid";
import { forSale } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Shop",
  description: "Audio plugins and tools by Tilo Hauk.",
};

export default function ShopPage() {
  return (
    <div className="space-y-10 px-6 pb-16 lg:px-16 lg:pt-8">
      <PageTitle intro="Audio plugins and tools from my own music production.">
        Shop
      </PageTitle>
      <ProjectGrid projects={forSale(projects)} />
    </div>
  );
}
