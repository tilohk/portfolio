import { projects } from "#site/content";
import Image from "next/image";
import Link from "next/link";
import { featuredProject } from "@/lib/dates";
import { SITE_NAME, siteUrl } from "@/lib/site";

const DISCIPLINES = [
  "Software development",
  "Creative technologies",
  "Music production",
  "UI/UX design",
];

// Structured data so search engines understand who this site is about.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: siteUrl(),
  jobTitle: "Software developer",
  knowsAbout: DISCIPLINES,
  sameAs: ["https://github.com/tilohk"],
};

export default function HomePage() {
  const featured = featuredProject(projects);

  return (
    <div className="grid lg:min-h-dvh lg:grid-cols-[1fr_50vw]">
      <script
        type="application/ld+json"
        // JSON-LD must be inline; the content is static and built from constants.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      {/* On mobile the header and this text fill the top half of the screen. */}
      <div className="flex min-h-[calc(50dvh-var(--spacing-header))] flex-col justify-between gap-12 px-6 pb-10 lg:min-h-0 lg:items-end lg:px-6 lg:pt-8">
        <div>
          <h1 className="sr-only">
            Tilo Hauk, software developer and music producer
          </h1>
          <ul className="space-y-3 text-xs tracking-[0.25em] text-teal uppercase lg:space-y-4 lg:text-right lg:text-sm">
            {DISCIPLINES.map((discipline) => (
              <li key={discipline}>{discipline}</li>
            ))}
          </ul>
        </div>
        {featured && (
          <Link
            href={`/projects/${featured.slug}`}
            className="text-sm tracking-[0.25em] text-teal uppercase transition-colors hover:text-plum"
          >
            Featured project
          </Link>
        )}
      </div>
      {featured && (
        // The caption names the link, so both images are decorative here.
        <Link
          href={`/projects/${featured.slug}`}
          className="relative block h-[50dvh] overflow-hidden focus-visible:-outline-offset-4 focus-visible:outline-cream lg:h-auto"
        >
          {/* Blurred backdrop: decorative, so a small file is enough. Scaled up to hide the soft blur edges. */}
          <Image
            src={featured.cover}
            alt=""
            fill
            sizes="10vw"
            className={`scale-125 object-cover blur-3xl ${featured.lightCover ? "invert" : ""}`}
          />
          {/* The uncropped cover, clearly off-center. */}
          <figure className="absolute top-[12%] right-[8%] w-[70%] lg:top-[15%]">
            <Image
              src={featured.cover}
              alt=""
              priority
              sizes="(min-width: 1024px) 33vw, 66vw"
              className="h-auto w-full drop-shadow-2xl"
            />
            <figcaption className="mt-3 border-t-1 pt-1 text-xs tracking-[0.25em] text-cream uppercase">
              {featured.title}
            </figcaption>
          </figure>
        </Link>
      )}
    </div>
  );
}
