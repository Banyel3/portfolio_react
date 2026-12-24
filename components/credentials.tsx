"use client";
import Image from "next/image";
import { useState } from "react";
import SectionHeader from "@/components/section-header";
import type { Badge, Certificate } from "@/content/site";
import { CURRENTLY_LEARNING } from "@/lib/constants";

type Tab = "skills" | "badges" | "certs";
const TABS: { key: Tab; label: string }[] = [
  { key: "skills", label: "Skills" },
  { key: "badges", label: "Badges" },
  { key: "certs", label: "Certifications" },
];

export default function Credentials({
  certificates,
  badges,
  skills,
}: {
  certificates: Certificate[];
  badges: Badge[];
  skills: Record<string, string[]>;
}) {
  const [tab, setTab] = useState<Tab>("skills");
  const counts: Record<Tab, number> = {
    skills: Object.values(skills).flat().length,
    badges: badges.length,
    certs: certificates.length,
  };
  const tabs = TABS.filter((t) => counts[t.key] > 0);
  const idx = tabs.findIndex((t) => t.key === tab);

  return (
    <section id="credentials" className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-20">
      <SectionHeader
        title="Skills"
        aside={
          tabs.length > 1 && (
            <div
              role="tablist"
              aria-label="Credential type"
              className="relative grid rounded-[10px] border border-border bg-card p-[3px]"
              style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
            >
              <span
                aria-hidden
                className="absolute bottom-[3px] top-[3px] rounded-lg bg-background shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-transform duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: `calc((100% - 6px) / ${tabs.length})`,
                  transform: `translateX(calc(${idx} * 100% + ${idx * 3}px))`,
                  left: 3,
                }}
              />
              {tabs.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative z-10 rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors ${
                    tab === t.key ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                  {counts[t.key] > 0 && (
                    <b className="ml-1.5 font-mono text-[11px] font-medium text-muted-foreground">{counts[t.key]}</b>
                  )}
                </button>
              ))}
            </div>
          )
        }
      />

      <div key={tab} className="animate-fade-in">
        {tab === "skills" &&
          (
            <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(skills).map(([category, names]) => (
                <div key={category}>
                  <h4 className="mb-3 flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground after:h-px after:flex-1 after:bg-border after:content-['']">
                    {category}
                  </h4>
                  <ul className="flex flex-wrap gap-2">
                    {names.map((name, i) => (
                      <li
                        key={name}
                        className="animate-fade-up rounded-lg border border-border bg-card px-3 py-[7px] text-[13.5px] font-medium text-foreground transition-[border-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px hover:border-primary"
                        style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

        {tab === "badges" &&
          (
            <div className="flex flex-wrap gap-4">
              {badges.map((b) => (
                <a
                  key={b.title}
                  href={b.badgeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-xl border border-border bg-card py-3 pl-3 pr-4 transition-colors hover:border-primary"
                >
                  <Image src={b.picture} alt="" className="h-14 w-14 object-contain" />
                  <span>
                    <b className="block text-sm font-semibold text-foreground">{b.title}</b>
                    <span className="text-[13px] text-muted-foreground">{b.issuer}</span>
                  </span>
                </a>
              ))}
            </div>
          )}

        {tab === "certs" &&
          (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((c) => (
                <li key={c.title} className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary">
                  <div className="truncate font-medium text-foreground">{c.title}</div>
                  <div className="mt-0.5 text-[13px] text-muted-foreground">
                    {[c.issuer, c.date].filter(Boolean).join(" · ")}
                  </div>
                  {c.level && (
                    <div className="mt-2 inline-block rounded border border-border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {c.level}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Currently learning:</span> {CURRENTLY_LEARNING}
      </p>
    </section>
  );
}
