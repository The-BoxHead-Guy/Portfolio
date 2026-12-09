import { Link } from "@tanstack/react-router";
import { EMAIL, GITHUB } from "@/lib/portfolio";
import { useCopy } from "@/lib/use-copy";

const navLink = "text-muted-foreground transition-colors hover:text-accent";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 lg:px-16">
        <div className="flex flex-col gap-1 border-b border-border pt-3 pb-1 text-[12.5px] sm:gap-3 sm:py-6 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="font-medium">Jhon Alessandro</span>
            <span className="hidden text-muted-foreground min-[480px]:inline">
              — Architect &amp; Systems Engineer
            </span>
          </Link>
          <nav
            aria-label="Main"
            className="-mx-2 flex flex-wrap sm:mx-0 sm:gap-x-6 [&>a]:px-2 [&>a]:py-2 sm:[&>a]:p-0"
          >
            <Link to="/" hash="work" className={navLink}>
              [work]
            </Link>
            <Link to="/stack" className={navLink} activeProps={{ className: "text-foreground" }}>
              [stack]
            </Link>
            <a href="/llms.txt" className={navLink}>
              [/llms.txt]
            </a>
            <Link to="/" hash="contact" className={navLink}>
              [contact]
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { copied, copy } = useCopy();
  return (
    <footer className="mx-auto mt-auto w-full max-w-[1280px] px-5 sm:px-10 lg:px-16">
      <div className="flex flex-col gap-3 border-t border-border py-6 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href={`mailto:${EMAIL}`} className="transition-colors hover:text-accent">
            {EMAIL}
          </a>
          <button
            type="button"
            onClick={() => void copy(EMAIL)}
            aria-live="polite"
            className="text-muted-foreground transition-[color,transform] hover:text-accent active:scale-95"
          >
            {copied ? "[copied ✓]" : "[copy]"}
          </button>
        </div>
        <a
          href={`https://github.com/${GITHUB}`}
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground transition-colors hover:text-accent"
        >
          GitHub: @{GITHUB}
        </a>
      </div>
    </footer>
  );
}
