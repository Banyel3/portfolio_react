import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export function useContact() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  // Set from the 429's Retry-After so the button stays off until the server
  // would accept again. The server enforces the limit; this just says so.
  const [limitedUntil, setLimitedUntil] = useState<number | null>(null);
  const limited = limitedUntil !== null && Date.now() < limitedUntil;

  async function send(data: Record<string, unknown>) {
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 429) {
        const wait = Number(res.headers.get("Retry-After")) || 3600;
        setLimitedUntil(Date.now() + wait * 1000);
      }
      if (!res.ok) throw new Error(json.error ?? "Could not send.");
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send.");
    }
  }

  return { status, error, limited, send, again: () => setStatus("idle") };
}
