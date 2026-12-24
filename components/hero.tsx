import { Github, Linkedin, Mail } from "lucide-react";
import {
  AVAILABILITY,
  CONTACT_EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
} from "@/lib/constants";
import { experiences } from "@/content/site";

const SOCIALS = [
  { href: `mailto:${CONTACT_EMAIL}`, label: "Email", Icon: Mail, external: false },
  { href: GITHUB_URL, label: "GitHub", Icon: Github, external: true },
  { href: LINKEDIN_URL, label: "LinkedIn", Icon: Linkedin, external: true },
];

const framesports = experiences.find((job) => job.company === "Framesports")!;
const cto = framesports.testimonials.find((t) => t.authorName === "Ori Marash")!;
const firstTwoSentences = cto.quote.split(/(?<=\.) /).slice(0, 2).join(" ");

export default function Hero() {
  return (
    <header className="relative overflow-hidden px-6 pb-20 pt-32 md:px-12 md:pt-40">
      {/* Ambient glow + dot grid, fades out before the first section */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_520px_at_78%_-10%,color-mix(in_oklch,var(--primary)_22%,transparent),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(color-mix(in_oklch,var(--foreground)_7%,transparent)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:linear-gradient(to_bottom,black_0,black_60%,transparent_100%)]"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16">
        <div>
          <h1
            className="animate-rise text-balance font-display text-[44px] font-bold leading-[1] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[76px]"
            style={{ animationDelay: "40ms" }}
          >
            Your backend, built and kept running<span className="text-primary">.</span>
          </h1>

          <p
            className="animate-rise mt-6 max-w-[580px] text-[18px] leading-relaxed text-muted-foreground"
            style={{ animationDelay: "120ms" }}
          >
            I&apos;m <strong className="font-medium text-foreground">Vaniel Cornelio</strong>, a developer in the
            Philippines. I build, fix and run APIs, databases, integrations and the servers behind them, for agencies and
            small software companies.
          </p>

          <div className="animate-rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "380ms" }}>
            <a
              href="#contact"
              className="group inline-flex h-[42px] items-center gap-2 rounded-lg bg-primary px-[18px] text-sm font-medium text-primary-foreground shadow-[0_8px_24px_-8px_color-mix(in_oklch,var(--primary)_60%,transparent)] transition-[transform,filter] duration-150 hover:-translate-y-px hover:brightness-110 active:scale-[0.98]"
            >
              Tell me what you need
            </a>
            <a
              href="#work"
              className="inline-flex h-[42px] items-center rounded-lg border border-border px-[18px] text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary"
            >
              See my work
            </a>
          </div>

          <div className="animate-rise mt-7" style={{ animationDelay: "420ms" }}>
            {AVAILABILITY.open && (
              <p className="flex items-center gap-2.5 text-[15px] font-medium text-foreground">
                <i aria-hidden className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
                {AVAILABILITY.text}
              </p>
            )}
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
              I reply within a day. My hours (UTC+8) overlap with the US and Australia.
            </p>
          </div>

          <div className="animate-rise mt-8 flex gap-2.5" style={{ animationDelay: "460ms" }}>
            {SOCIALS.map(({ href, label, Icon, external }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="grid h-10 w-10 place-items-center rounded-full border border-border text-muted-foreground transition-[border-color,color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-primary hover:text-foreground"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <figure className="animate-rise lg:pt-1" style={{ animationDelay: "260ms" }}>
          <blockquote className="text-pretty -indent-[0.45em] font-display text-xl font-medium leading-[1.45] tracking-[-0.01em] text-foreground lg:text-[23px]">
            “{firstTwoSentences}”
          </blockquote>
          <figcaption className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
            <b className="font-semibold text-foreground">{cto.authorName}</b>
            <br />
            {cto.authorRole}, {framesports.company}
          </figcaption>
        </figure>
      </div>
    </header>
  );
}
