import { createFileRoute, Link } from "@tanstack/react-router";
import { stackMatrix } from "@/lib/portfolio";
import { assetUrl, canonical } from "@/lib/site";
import { serializeJsonLd, stackGraph } from "@/lib/structured-data";

export const Route = createFileRoute("/stack")({
  head: () => ({
    meta: [
      { title: "Stack — Jhon Alessandro" },
      {
        name: "description",
        content: "Core competencies across backend, frontend, data and infrastructure.",
      },
      { property: "og:title", content: "Stack — Jhon Alessandro" },
      {
        property: "og:description",
        content: "Core competencies across backend, frontend, data and infrastructure.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical("/stack") },
      { property: "og:image", content: assetUrl("/og/stack.png") },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "Jhon Alessandro technical stack by layer: backend, frontend, data and infrastructure.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: assetUrl("/og/stack.png") },
      {
        name: "twitter:image:alt",
        content:
          "Jhon Alessandro technical stack by layer: backend, frontend, data and infrastructure.",
      },
    ],
    links: [{ rel: "canonical", href: canonical("/stack") }],
    scripts: [{ type: "application/ld+json", children: serializeJsonLd(stackGraph()) }],
  }),
  component: StackPage,
});

function StackPage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-5 sm:px-10 lg:px-16">
      <section className="grid grid-cols-12 gap-x-8 border-b border-border pb-14 pt-14 sm:pt-20">
        <h1 className="col-span-12 font-serif text-[38px] leading-[1.06] tracking-[-0.02em] sm:text-[48px] lg:col-span-9 lg:text-[56px]">
          Technical stack, <em className="italic">by layer.</em>
        </h1>
      </section>
      <section className="grid grid-cols-12 gap-x-8 gap-y-6 py-14">
        <h2 className="col-span-12 text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground lg:col-span-3">
          Core Competencies
        </h2>
        <div className="col-span-12 lg:col-span-9">
          {stackMatrix.map((row, i) => (
            <div
              key={row.category}
              className={`grid grid-cols-1 gap-x-8 gap-y-3 border-t py-6 md:grid-cols-9 ${i === 0 ? "border-foreground" : "border-border"}`}
            >
              <div className="md:col-span-3">
                <span className="text-[12px] text-accent">{String(i + 1).padStart(2, "0")} /</span>
                <h3 className="mt-1 font-serif text-[24px] leading-tight">{row.category}</h3>
              </div>
              <ul className="grid grid-cols-1 gap-x-8 gap-y-1 text-[13px] leading-[1.65] sm:grid-cols-2 md:col-span-6">
                {row.items.map((it) => (
                  <li key={it} className="border-b border-border py-2">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link
            to="/"
            hash="work"
            className="mt-8 inline-block text-[12.5px] text-muted-foreground transition-colors hover:text-accent"
          >
            [← back to case studies]
          </Link>
        </div>
      </section>
    </main>
  );
}
