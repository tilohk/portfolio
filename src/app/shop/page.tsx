import { products } from "#site/content";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { sortByDate } from "@/lib/dates";
import { formatPrice } from "@/lib/shop";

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
      <ul className="grid gap-6 lg:grid-cols-3">
        {sortByDate(products).map((product) => (
          <li key={product.slug} className="group">
            <Link href={`/shop/${product.slug}`} className="block">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={product.cover}
                  alt={product.coverAlt}
                  fill
                  loading="eager"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <h2 className="mt-3 text-sm tracking-[0.2em] uppercase transition-colors group-hover:text-plum">
                {product.title}
              </h2>
              <p className="mt-1 text-sm text-teal">
                {formatPrice(product.price)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
