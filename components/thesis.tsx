import DemoRequest from "@/components/demo-request";
import SectionHeader from "@/components/section-header";
import ThesisTree from "@/components/thesis-tree";
import { thesis } from "@/content/site";

export default function Thesis() {
  return (
    <section id="thesis" className="mx-auto max-w-7xl px-6 py-20 md:px-12 md:py-28">
      <SectionHeader title="Thesis">{thesis.lede}</SectionHeader>

      <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-16">
        <div className="mx-auto w-full max-w-[460px]">
          <ThesisTree />
          <p className="mt-6 text-[15px] leading-relaxed text-foreground">{thesis.caption}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{thesis.source}</p>
        </div>

        <div>
          <h3 className="font-display text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-foreground">
            {thesis.title}
          </h3>
          <p className="mt-2 max-w-[54ch] text-balance text-[17px] leading-snug text-foreground">{thesis.subtitle}</p>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{thesis.credit}</p>

          <dl className="mt-7">
            {thesis.outline.map(({ heading, text }) => (
              <div key={heading} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[165px_1fr] sm:gap-6 lg:grid-cols-1 lg:gap-1 xl:grid-cols-[165px_1fr] xl:gap-6">
                <dt className="text-[15px] font-medium leading-relaxed text-foreground">{heading}</dt>
                <dd className="text-[15px] leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {thesis.stack.map((name) => (
              <span key={name} className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground">
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <DemoRequest />
    </section>
  );
}
