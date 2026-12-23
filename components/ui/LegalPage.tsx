import type { ReactNode } from "react";
import Link from "next/link";
import { PageHero } from "./Section";
import { BackHomeBar } from "./BackHome";
import { legalLinks, site } from "@/lib/site";

const missing = () =>
  [
    !site.legalName && "legal entity name",
    !site.address && "physical address",
    !site.phone && "customer-service phone",
    site.stateLicenses.length === 0 && "state licenses / NMLS (if required)",
  ].filter(Boolean) as string[];

export function LegalPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  const todo = missing();
  return (
    <>
      <PageHero eyebrow="Legal" title={title} intro={intro ?? `Last updated ${site.lastUpdated}`} />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-10 sm:px-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Legal documents" className="hidden lg:block">
          <ul className="sticky top-28 space-y-1 border-l border-navy-900/10">
            {legalLinks.filter((l) => !l.href.includes("#")).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-silver-500 hover:border-gold-400 hover:text-navy-900">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="legal max-w-3xl">
          {process.env.NODE_ENV !== "production" && todo.length > 0 && (
            <div className="mb-8 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
              <strong>Compliance TODO (visible in development only):</strong> complete {todo.join(", ")} in <code>lib/site.ts</code>,
              and have qualified counsel review this document before launch.
            </div>
          )}
          {children}
        </article>
      </div>
      <div className="px-5 pb-16 sm:px-8">
        <BackHomeBar text="Done reading?" />
      </div>
    </>
  );
}

export const entity = site.legalName ?? site.name;
