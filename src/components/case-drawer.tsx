import * as Dialog from "@radix-ui/react-dialog";
import type { CaseStudy } from "@/lib/portfolio";
import type { ReactNode } from "react";

export function CaseDrawer({
  study,
  onClose,
}: {
  study: CaseStudy | undefined;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={!!study} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/20 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[760px] flex-col border-l border-border bg-background font-mono outline-hidden data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right">
          {study && (
            <>
              <div className="flex items-center justify-between border-b border-border px-5 py-3 text-[12.5px] sm:px-10 sm:py-5">
                <span className="text-accent">{study.index} /</span>
                <Dialog.Close className="-mr-2 rounded-[var(--radius)] px-2 py-2 outline-hidden focus-visible:ring-1 focus-visible:ring-ring text-muted-foreground transition-colors hover:text-accent">
                  [close · esc]
                </Dialog.Close>
              </div>
              <div className="flex-1 overflow-y-auto px-5 pb-16 sm:px-10">
                <Dialog.Title className="pt-6 font-serif text-[30px] sm:pt-8 sm:text-[34px] leading-[1.08] tracking-[-0.02em] sm:text-[44px]">
                  {study.title}
                  {study.domain && (
                    <span className="ml-2 font-mono text-[15px] tracking-normal text-muted-foreground">
                      {study.domain}
                    </span>
                  )}
                </Dialog.Title>
                <Dialog.Description className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.75] text-muted-foreground">
                  {study.summary}
                </Dialog.Description>
                <p className="mt-4 text-[12px] text-muted-foreground">{study.stack.join(" / ")}</p>

                <Section n="01" title="The Engineering Bottleneck & High-Stakes Constraints">
                  <List items={study.bottleneck} />
                </Section>

                <Section n="02" title="Architecture & Data Flow">
                  <figure className="-mx-5 sm:mx-0">
                    <pre
                      tabIndex={0}
                      aria-label={`${study.title} architecture diagram`}
                      className="overflow-x-auto bg-term px-5 py-5 text-[10.5px] leading-[1.65] text-term-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:rounded-[var(--radius)] sm:text-[11.5px] sm:leading-[1.7]"
                    >
                      {study.diagram}
                    </pre>
                    {study.diagram.split("\n").some((l) => l.length > 46) && (
                      <figcaption className="px-5 pt-2 text-[11px] text-muted-foreground sm:hidden">
                        ← swipe to see the full diagram →
                      </figcaption>
                    )}
                  </figure>
                  <List items={study.flow} className="mt-6" />
                </Section>

                <Section n="03" title="Production Impact & Live URLs">
                  <List items={study.impact} />
                  {study.urls.length > 0 ? (
                    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px]">
                      {study.urls.map((u) => (
                        <a
                          key={u}
                          href={`https://${u}`}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-border underline-offset-4 transition-colors hover:text-accent"
                        >
                          {u} ↗
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-[12.5px] text-muted-foreground">
                      Internal system · no public URL
                    </p>
                  )}
                </Section>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t sm:mt-12 border-foreground pt-6">
      <h3 className="mb-5 text-[11.5px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="text-accent">{n} /</span> {title}
      </h3>
      {children}
    </section>
  );
}

function List({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-3 text-[13px] leading-[1.65] ${className}`}>
      {items.map((i) => (
        <li key={i} className="grid grid-cols-[1.5ch_minmax(0,1fr)] gap-2">
          <span className="text-muted-foreground">-</span>
          <span>{i}</span>
        </li>
      ))}
    </ul>
  );
}
