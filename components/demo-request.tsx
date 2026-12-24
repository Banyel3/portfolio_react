"use client";

import { useContact } from "@/components/use-contact";
import { demoRequest } from "@/lib/demo-request";

export default function DemoRequest() {
  const { status, error, limited, send } = useContact();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { email, company } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    send(demoRequest(email, company));
  }

  return (
    <div className="mt-14 grid gap-5 rounded-xl border border-border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:gap-12">
      <div>
        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">Want to see the real one?</h3>
        <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">
          Leave your email and I&apos;ll set up a live election for you. You vote from your own phone.
        </p>
      </div>

      {status === "sent" ? (
        <p role="status" className="animate-rise text-[15px] font-medium leading-relaxed text-foreground">
          Got it. I reply within a day, and we&apos;ll pick a time.
        </p>
      ) : (
        <div>
          <form onSubmit={onSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Your email</span>
              <input
                name="email"
                type="email"
                required
                maxLength={200}
                autoComplete="email"
                placeholder="you@company.com"
                className="h-[46px] w-full rounded-lg border border-border bg-background px-3.5 text-base text-foreground transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </label>
            <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <button
              type="submit"
              disabled={status === "sending" || limited}
              className="h-[46px] shrink-0 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : limited ? "Limit reached" : "Ask for a demo"}
            </button>
          </form>
          {status === "error" && (
            <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
