import { after, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CONTACT_EMAIL } from "@/lib/constants";
import { renderContactEmail } from "@/lib/contact-email";

// Sends the contact form to CONTACT_TO (defaults to CONTACT_EMAIL) through the
// Resend REST API. Needs RESEND_API_KEY; RESEND_FROM is optional (defaults to
// Resend's shared onboarding sender, which can only deliver to the Resend
// account owner's address; verify a domain to change it).
//
// The limits protect Resend credits. The contact_messages table keeps count
// across serverless instances, but it never decides whether a message goes out:
// when the database fails or is slow to wake, this instance counts in memory.
const PER_IP_PER_HOUR = 3;
const GLOBAL_PER_DAY = 20;
const LEDGER_WAIT_MS = 3000;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const Body = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  message: z.string().trim().min(10).max(5000),
  company: z.string().max(0).optional(), // honeypot: must stay empty
});

// Trusts x-forwarded-for because Vercel overwrites it with the real client IP.
// Behind any other host this header is attacker-controlled; only the global cap
// would still hold.
//
// IPv6 is bucketed by /64: one subscriber usually owns a whole /64, so
// limiting per address would let them rotate through 2^64 of them.
function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim().slice(0, 64);
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  return `${full.slice(0, 4).map((g) => g.toLowerCase().replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

type Count = { perIp: number; global: number };

const limited = (msg: string, retryAfterSec: number) =>
  NextResponse.json({ error: msg }, { status: 429, headers: { "Retry-After": String(retryAfterSec) } });

function overLimit({ perIp, global }: Count) {
  if (perIp > PER_IP_PER_HOUR)
    return limited("Too many messages from this connection. Try again in an hour, or email me directly.", 3600);
  if (global > GLOBAL_PER_DAY) return limited("The form is paused for today. Email me directly and I will reply.", 6 * 3600);
  return null;
}

// Insert first, then count including our own row: counting first would let a
// burst of parallel requests all see "under the limit" before any inserts.
async function countInLedger(data: { name: string; email: string; message: string; ip: string }, now: number) {
  const { id } = await prisma.contactMessage.create({ data, select: { id: true } });
  const [perIp, global] = await Promise.all([
    prisma.contactMessage.count({ where: { ip: data.ip, createdAt: { gte: new Date(now - HOUR) } } }),
    prisma.contactMessage.count({ where: { createdAt: { gte: new Date(now - DAY) } } }),
  ]);
  return { id, perIp, global };
}

let recent: { ip: string; at: number }[] = [];

function countInMemory(ip: string, now: number): Count {
  recent = recent.filter((m) => m.at > now - DAY);
  const count = {
    perIp: recent.filter((m) => m.ip === ip && m.at > now - HOUR).length + 1,
    global: recent.length + 1,
  };
  if (!overLimit(count)) recent.push({ ip, at: now });
  return count;
}

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Email is not configured on this server." }, { status: 503 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the fields and try again." }, { status: 400 });
  }
  const { name, email, message } = parsed.data;
  const ip = clientIp(req);
  const now = Date.now();

  const ledger = countInLedger({ name, email, message, ip }, now);
  const updateLedger = (change: (id: string) => Promise<unknown>) =>
    after(() => ledger.then(({ id }) => change(id)).catch((err) => console.error("[contact] ledger not updated:", err)));

  const count: Count = await Promise.race([
    ledger,
    new Promise<never>((_, reject) => setTimeout(reject, LEDGER_WAIT_MS, new Error("the database is too slow"))),
  ]).catch((err) => {
    console.error("[contact] counting in memory:", err);
    return countInMemory(ip, now);
  });

  const refusal = overLimit(count);
  if (refusal) {
    // Rejected rows are deleted so a flood cannot fill the table.
    updateLedger((id) => prisma.contactMessage.delete({ where: { id } }));
    return refusal;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO ?? CONTACT_EMAIL],
        reply_to: email,
        ...renderContactEmail({ name, email, message }),
      }),
    });
    if (!res.ok) throw new Error(`resend answered ${res.status}: ${await res.text()}`);
  } catch (err) {
    console.error("[contact] email not sent:", err);
    return NextResponse.json({ error: "Could not send right now. Email me directly instead." }, { status: 502 });
  }

  updateLedger((id) => prisma.contactMessage.update({ where: { id }, data: { sent: true } }));
  return NextResponse.json({ ok: true });
}
