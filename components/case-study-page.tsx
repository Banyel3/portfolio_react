import Link from "next/link";
import type { CaseStudy } from "@/content/site";

export default function CaseStudyPage(props: CaseStudy) {
  return (
    <article className="mx-auto max-w-3xl px-6 py-12 sm:py-20">
      <Link href="/#work" className="text-sm text-muted-foreground hover:underline">
        ← All projects
      </Link>

      <header className="mt-4 mb-10">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{props.title}</h1>
        {props.status === "WIP" && (
          <p className="mt-3 inline-block rounded-md border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] text-amber-300">
            Work in progress
          </p>
        )}
        {props.status === "DISCONTINUED" && (
          <p className="mt-3 inline-block rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] text-muted-foreground">
            Discontinued
          </p>
        )}
        {props.role && (
          <p className="mt-2 text-sm text-muted-foreground">{props.role}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {props.stack.map((s) => (
            <span
              key={s}
              className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
            >
              {s}
            </span>
          ))}
        </div>
        <p className="mt-6 max-w-prose text-lg leading-relaxed">{props.summary}</p>
      </header>

      <Section title="Problem">
        <p className="max-w-prose whitespace-pre-line">{props.problem}</p>
      </Section>

      {props.decisions.length > 0 && (
        <Section title="Decisions">
          <ol className="space-y-6">
            {props.decisions.map((d, i) => (
              <li key={i} className="rounded-lg border border-border p-5">
                <h3 className="font-semibold">
                  {i + 1}. {d.title}
                </h3>
                <p className="mt-2 text-sm">
                  <strong>Chose:</strong> {d.chose}
                </p>
                {d.rejected && (
                  <p className="mt-1 text-sm">
                    <strong>Rejected:</strong> {d.rejected}
                  </p>
                )}
                <p className="mt-2 text-sm text-muted-foreground">
                  <strong>Why:</strong> {d.why}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {props.architecture && (
        <Section title="Architecture">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={props.architecture}
            alt={`${props.title} architecture`}
            className="w-full rounded-lg border border-border"
          />
        </Section>
      )}

      {props.ops && (
        <Section title="Operations">
          <pre className="max-w-prose whitespace-pre-wrap rounded-lg bg-muted p-4 text-sm">
            {props.ops}
          </pre>
        </Section>
      )}

      {props.reflections && (
        <Section title="What I'd do differently">
          <p className="max-w-prose whitespace-pre-line">{props.reflections}</p>
        </Section>
      )}

      {(props.liveUrl || props.repoUrl) && (
        <Section title="Try it">
          <div className="flex flex-wrap gap-3">
            {props.liveUrl && (
              <a
                href={props.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Live demo →
              </a>
            )}
            {props.repoUrl && (
              <a
                href={props.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-border px-5 py-2.5 text-sm font-medium hover:border-primary"
              >
                View source →
              </a>
            )}
          </div>
        </Section>
      )}
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-display text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
