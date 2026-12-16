import { products } from "#site/content";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ImageLightbox } from "@/components/image-lightbox";
import { MdxContent } from "@/components/mdx-content";
import { PageTitle } from "@/components/page-title";
import { formatPrice } from "@/lib/shop";
import { BASE_OPEN_GRAPH } from "@/lib/site";

// Every path is prerendered from generateStaticParams, so reading params up front is cheap and keeps
// the full page in the static HTML (no streaming, works without JavaScript).
export const instant = false;

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

async function getProduct(params: PageProps<"/shop/[slug]">["params"]) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await getProduct(params);
  return {
    title: product.title,
    description: product.summary,
    openGraph: {
      ...BASE_OPEN_GRAPH,
      images: [
        {
          url: product.cover.src,
          width: product.cover.width,
          height: product.cover.height,
          alt: product.coverAlt,
        },
      ],
    },
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/shop/[slug]">) {
  const product = await getProduct(params);

  return (
    <article className="px-6 pb-16 lg:px-16 lg:pt-8">
      <PageTitle intro={product.summary}>{product.title}</PageTitle>

      <div className="mt-10 max-w-3xl">
        <ImageLightbox src={product.cover.src} alt={product.coverAlt}>
          <div className="relative aspect-[16/10]">
            <Image
              src={product.cover}
              alt={product.coverAlt}
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 48rem) 48rem, 100vw"
              className="object-cover"
            />
          </div>
        </ImageLightbox>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[16rem_1fr]">
        <dl className="space-y-6 text-sm">
          <div>
            <dt className="tracking-[0.25em] text-teal uppercase">Price</dt>
            <dd className="mt-1">
              {product.price && formatPrice(product.price)}
              {product.price && product.checkout ? (
                <a
                  href={product.checkout}
                  className="mt-3 block w-fit bg-plum px-6 py-2.5 font-extrabold tracking-[0.12em] text-cream uppercase font-stretch-expanded transition-colors hover:bg-ink"
                >
                  Buy {product.title}
                </a>
              ) : (
                <span className="mt-1 block">Coming soon</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="tracking-[0.25em] text-teal uppercase">Formats</dt>
            <dd className="mt-1">{product.formats.join(", ")}</dd>
          </div>
          <div>
            <dt className="tracking-[0.25em] text-teal uppercase">Platforms</dt>
            <dd className="mt-1">{product.platforms.join(", ")}</dd>
          </div>
        </dl>
        <div>
          {product.demos.length > 0 && (
            <section aria-labelledby="demos" className="mb-12">
              <h2
                id="demos"
                className="text-sm tracking-[0.25em] text-teal uppercase"
              >
                Demos
              </h2>
              <ul className="mt-4 space-y-5">
                {product.demos.map((demo) => (
                  <li key={demo.file}>
                    <p>{demo.title}</p>
                    <audio
                      controls
                      preload="none"
                      src={demo.file}
                      aria-label={demo.title}
                      className="mt-2 w-full"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <MdxContent code={product.body} />
        </div>
      </div>
    </article>
  );
}
