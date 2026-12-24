import { Agent, get } from "node:https";
import { unstable_cache } from "next/cache";
import { INFRA } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

type Status = "up" | "down" | "unknown";
type Probe = { status: Status; ms: number | null; code: number | null };

// Runs on each page regeneration (revalidate = 60 on the page).
//
// node:https, not fetch: Next caches GET fetches made during a static render,
// so a fetch here would report a cache read as latency — and `no-store` would
// make the whole page dynamic.
//
// Two requests on one keep-alive connection, report the faster: the first pays
// for TLS and the cold path through the tunnel, the second is the round trip a
// warm visitor would see. GET, not HEAD: pondo (FastAPI) answers HEAD with 405.
function hit(agent: Agent): Promise<{ code: number; ms: number }> {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const req = get(INFRA.probeUrl, { agent, timeout: 5000 }, (res) => {
      res.resume().on("end", () => resolve({ code: res.statusCode ?? 0, ms: Date.now() - t0 }));
    });
    req.on("timeout", () => req.destroy(new Error("timeout"))).on("error", reject);
  });
}

async function probeOrigin(): Promise<Probe> {
  const agent = new Agent({ keepAlive: true, maxSockets: 1 });
  let best: Probe = { status: "unknown", ms: null, code: null };
  try {
    for (let i = 0; i < 2; i++) {
      const r = await hit(agent).catch(() => null);
      if (r && (best.ms === null || r.ms < best.ms)) {
        best = { status: r.code >= 200 && r.code < 300 ? "up" : "down", ms: r.ms, code: r.code };
      }
    }
  } finally {
    agent.destroy();
  }
  return best;
}

// Read at most hourly: every read wakes the database, whose free plan stops for
// the rest of the month once its hours are used up. No answer hides the rows.
const readStats = unstable_cache(() => prisma.infraStats.findUnique({ where: { id: 1 } }), ["infra-stats"], {
  revalidate: 3600,
});

async function loadStats() {
  try {
    return await readStats();
  } catch (err) {
    console.error("[infra] stats read failed:", err);
    return null;
  }
}

function ago(date: Date | string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  if (min < 60) return `${min}m ago`;
  if (min < 1440) return `${Math.round(min / 60)}h ago`;
  return `${Math.round(min / 1440)}d ago`;
}

const TONE: Record<Status, { dot: string; text: string; label: string }> = {
  up: { dot: "bg-emerald-400", text: "text-emerald-400", label: "UP" },
  down: { dot: "bg-red-500", text: "text-red-400", label: "DOWN" },
  unknown: { dot: "bg-zinc-400", text: "text-muted-foreground", label: "NO SIGNAL" },
};

export default async function InfraStatusCard() {
  const [probe, stats] = await Promise.all([probeOrigin(), loadStats()]);
  const tone = TONE[probe.status];

  return (
    <aside
      aria-label={`Self-hosted infrastructure status: ${tone.label.toLowerCase()}`}
      className="overflow-hidden rounded-[14px] border border-border bg-gradient-to-b from-card to-card/80 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8),inset_0_0_0_1px_color-mix(in_oklch,var(--primary)_8%,transparent)]"
    >
      <div className="flex h-11 items-center justify-between border-b border-border bg-background/40 px-4">
        <span className="flex items-center gap-2.5 font-mono text-[13px] font-medium">
          <i className={`h-2 w-2 rounded-full ${tone.dot} animate-pulse-dot`} />
          {INFRA.host}
        </span>
        <span className={`rounded-[5px] px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.08em] ${tone.text} bg-current/10`}>
          {probe.status === "up" ? "LIVE" : tone.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px bg-border">
        <Row label="Status">
          <span className={tone.text}>{tone.label}</span>
          {probe.ms !== null && (
            <Unit>
              {probe.code} · {probe.ms} ms
            </Unit>
          )}
        </Row>
        {stats?.uptime30d != null && (
          <Row label="Uptime · 30d">
            {stats.uptime30d.toFixed(1)}
            <Unit>%</Unit>
          </Row>
        )}
        {stats?.services != null && <Row label="Services hosted">{stats.services}</Row>}
        {stats?.lastDeploy && <Row label="Last deploy">{ago(stats.lastDeploy)}</Row>}
      </div>

      <div className="flex flex-wrap gap-1.5 border-t border-border bg-card px-4 py-3.5">
        {INFRA.stack.map((s) => (
          <span key={s} className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground">
            {s}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-background/40 px-4 py-3 text-xs text-muted-foreground">
        <span>Probes {INFRA.probeHost} via tunnel · 60 s</span>
        <a
          href={INFRA.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 font-medium text-accent hover:text-foreground"
        >
          Open the demo
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </aside>
  );
}

function Unit({ children }: { children: React.ReactNode }) {
  return <small className="ml-1 font-mono text-[13px] font-medium text-muted-foreground">{children}</small>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-card px-4 py-4 last:odd:col-span-2">
      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</div>
      <div className="mt-1.5 font-display text-[26px] font-semibold leading-none tracking-[-0.02em]">{children}</div>
    </div>
  );
}
