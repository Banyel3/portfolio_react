"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Boxes, KeyRound, Lock, LockOpen, Mail, ShieldCheck, Sigma } from "lucide-react";
import { isOpen, KEYS, NEEDED, play, sealed, start } from "@/lib/ballot-box";

type Point = [x: number, y: number];

// The whole tree is laid out on this board. Nodes are HTML placed in percent, lines and ballots are
// SVG in the same units, so both scale together and the text keeps its size on a phone.
const BOARD: Point = [400, 640];
const VOTE: Point = [200, 27];
const SEAL: Point = [200, 110];
const CHEAT: Point = [346, 110];
const CHECKS: Point = [200, 202];
const COPIES: Point[] = [[66, 300], [200, 300], [334, 300]];
const SUM: Point = [200, 378];
const HOLDERS: Point[] = [[40, 460], [120, 460], [200, 460], [280, 460], [360, 460]];
const RESULT: Point = [200, 574];
const STEP: Point = [156, 54];
const COPY: Point = [112, 46];

const KEY_COLOURS = [
  "text-rose-700 dark:text-rose-400",
  "text-amber-700 dark:text-amber-400",
  "text-emerald-700 dark:text-emerald-400",
  "text-sky-700 dark:text-sky-400",
  "text-violet-700 dark:text-violet-400",
];

const place = ([x, y]: Point, [width, height]: Point) => ({
  left: `${((x - width / 2) / BOARD[0]) * 100}%`,
  top: `${((y - height / 2) / BOARD[1]) * 100}%`,
  width: `${(width / BOARD[0]) * 100}%`,
  height: `${(height / BOARD[1]) * 100}%`,
});
const at = ([x, y]: Point) => `translate(${x}px, ${y}px)`;

const node =
  "absolute flex items-center justify-center gap-2 rounded-xl border border-border bg-card text-[13px] font-medium leading-tight text-foreground sm:text-sm";
const button =
  "transition-[border-color,filter,transform] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function ThesisTree() {
  const [box, move] = useReducer(play, start);
  const [ballots, setBallots] = useState<{ id: number; forged: boolean }[]>([]);
  const [news, setNews] = useState("");
  const latest = useRef(box);
  const nextId = useRef(0);
  const board = useRef<HTMLDivElement>(null);

  const open = isOpen(box);
  const total = sealed(box).toLocaleString("en-US");

  useEffect(() => {
    latest.current = box;
  }, [box]);

  // Returns whether the ballot got in, so the drawing can split it in three or throw it out.
  const arrive = useCallback((forged: boolean) => {
    const letIn = !forged && !isOpen(latest.current);
    move(forged ? { type: "cheat" } : { type: "vote", pick: Math.floor(Math.random() * start.counts.length) });
    setNews(letIn ? "Vote let in." : "Ballot kept out.");
    return letIn;
  }, []);

  const send = useCallback(
    (forged: boolean) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) arrive(forged);
      else setBallots((now) => [...now, { id: nextId.current++, forged }]);
    },
    [arrive],
  );

  // Plays one real and one forged ballot the first time the tree is seen, then waits for the visitor.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let second: number;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        send(false);
        second = window.setTimeout(() => send(true), 2600);
      },
      { threshold: 0.35 },
    );
    seen.observe(board.current!);
    return () => {
      seen.disconnect();
      window.clearTimeout(second);
    };
  }, [send]);

  const turn = (key: number) => {
    const next = play(box, { type: "turn", key });
    move({ type: "turn", key });
    setNews(isOpen(next) ? "The total is open." : `${next.turned.length} of ${NEEDED} keys turned. Locked.`);
  };

  return (
    <div
      ref={board}
      role="group"
      aria-label="A small election to try: cast a vote, try to cheat, and turn three keys to open the total"
      className="relative mx-auto aspect-[400/640] w-full max-w-[460px]"
    >
      <svg viewBox={`0 0 ${BOARD.join(" ")}`} aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
        <g className="text-muted-foreground/50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 4" fill="none">
          <path d={`M${VOTE} L${CHECKS} M${CHEAT} L${CHECKS}`} />
          {COPIES.map((copy) => (
            <path key={copy[0]} d={`M${CHECKS} L${copy} L${SUM}`} />
          ))}
          {HOLDERS.map((holder) => (
            <path key={holder[0]} d={`M${SUM} L${holder} L${RESULT}`} />
          ))}
        </g>
        {box.turned.map((key) => (
          <path
            key={key}
            className={KEY_COLOURS[key]}
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            d={`M${SUM} L${HOLDERS[key]} L${RESULT}`}
          />
        ))}
        {ballots.map(({ id, forged }) => (
          <Ballot
            key={id}
            forged={forged}
            onArrive={arrive}
            onGone={() => setBallots((now) => now.filter((ballot) => ballot.id !== id))}
          />
        ))}
      </svg>

      <button
        type="button"
        onClick={() => send(false)}
        style={place(VOTE, [156, 46])}
        className={`absolute rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-110 sm:text-[15px] ${button}`}
      >
        Cast a vote
      </button>
      <button
        type="button"
        onClick={() => send(true)}
        style={place(CHEAT, [106, 44])}
        className={`absolute rounded-xl border border-rose-500/60 bg-card text-[13px] font-semibold text-rose-700 hover:border-rose-500 dark:text-rose-300 sm:text-sm ${button}`}
      >
        Try to cheat
      </button>

      <div style={place(SEAL, STEP)} className={node}>
        <Mail aria-hidden className="h-[18px] w-[18px] shrink-0 text-amber-700 dark:text-amber-400" />
        <span>
          Sealed on
          <br />
          your phone
        </span>
      </div>

      <p style={place([54, 202], [104, 56])} className="absolute flex flex-col justify-center text-right text-[13px] leading-snug text-muted-foreground">
        <span>
          <span className="font-semibold tabular-nums text-foreground">{total}</span> let in
        </span>
      </p>
      <div style={place(CHECKS, STEP)} className={node}>
        <ShieldCheck aria-hidden className="h-[18px] w-[18px] shrink-0 text-emerald-700 dark:text-emerald-400" />
        Six checks
      </div>
      <p style={place([346, 202], [104, 56])} className="absolute flex flex-col justify-center text-[13px] leading-snug text-muted-foreground">
        <span>
          <span className="font-semibold tabular-nums text-foreground">{box.refused}</span> kept out
        </span>
        {box.reason && <span className="text-xs leading-tight text-rose-700 dark:text-rose-300">{box.reason}</span>}
      </p>

      {COPIES.map((copy, i) => (
        <div key={copy[0]} style={place(copy, COPY)} className={node}>
          <Boxes aria-hidden className="h-[18px] w-[18px] shrink-0 text-sky-700 dark:text-sky-400" />
          <span>
            Ledger
            <br />
            copy {i + 1}
          </span>
        </div>
      ))}

      <div style={place(SUM, [250, 38])} className={node}>
        <Sigma aria-hidden className="h-4 w-4 shrink-0 text-violet-700 dark:text-violet-400" />
        Added up while still sealed
      </div>

      {HOLDERS.map((holder, key) => {
        const turned = box.turned.includes(key);
        return (
          <button
            key={holder[0]}
            type="button"
            aria-pressed={turned}
            aria-label={`Key ${key + 1} of ${KEYS}`}
            onClick={() => turn(key)}
            style={place(holder, [60, 60])}
            className={`absolute grid place-items-center rounded-full border-2 bg-card ${KEY_COLOURS[key]} ${
              turned ? "border-current" : "border-border hover:border-current"
            } ${button}`}
          >
            <KeyRound aria-hidden className={`h-6 w-6 transition-transform duration-300 ${turned ? "rotate-90" : ""}`} />
          </button>
        );
      })}

      <div style={place(RESULT, [330, 124])} className="absolute overflow-hidden rounded-xl border border-border bg-card px-4 py-2.5">
        {open ? (
          <div className="flex h-full animate-rise flex-col">
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
              <LockOpen aria-hidden className="h-4 w-4 text-accent" />
              {total} let in, {total} counted
            </p>
            <ol className="mt-1.5 grid min-h-0 flex-1 grid-cols-4 gap-3">
              {box.counts.map((count, i) => (
                <li key={i} className="flex min-h-0 flex-col justify-end text-center text-xs leading-tight text-muted-foreground">
                  <span className="font-semibold tabular-nums text-foreground">{count}</span>
                  <span
                    aria-hidden
                    className="animate-tick my-0.5 rounded-sm bg-accent"
                    style={{ height: `${(count / Math.max(...box.counts)) * 45}%` }}
                  />
                  {"ABCD"[i]}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <Lock aria-hidden className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              {box.turned.length === 0 ? "The total is locked" : `${box.turned.length} of ${NEEDED} keys. Still locked`}
            </p>
            <p className="text-[13px] leading-snug text-muted-foreground">Turn any {NEEDED} of the {KEYS} keys to open it</p>
          </div>
        )}
      </div>

      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

function Ballot({
  forged,
  onArrive,
  onGone,
}: {
  forged: boolean;
  onArrive: (forged: boolean) => boolean;
  onGone: () => void;
}) {
  const group = useRef<SVGGElement>(null);
  const gone = useRef(onGone);

  useEffect(() => {
    const [slip, ...sealedCopies] = [...group.current!.querySelectorAll("g")];
    const [seal, good, bad, ...stored] = [...group.current!.querySelectorAll(":scope > rect")];
    const running: Animation[] = [];
    const go = (el: Element, frames: Keyframe[], duration: number, easing: string) => {
      const animation = el.animate(frames, { duration, easing, fill: "forwards" });
      running.push(animation);
      return animation.finished;
    };
    // Slowest halfway, where the ballot is out in the open between two boxes.
    const travel = (el: Element, from: Point, to: Point, duration: number) =>
      go(
        el,
        [
          { transform: at(from), opacity: 1 },
          { transform: at(to), opacity: 1 },
        ],
        duration,
        "cubic-bezier(0.3, 0.6, 0.7, 0.4)",
      );
    const light = (box: Element) =>
      go(box, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], 650, "ease-out").catch(() => {});

    (async () => {
      const [envelope] = sealedCopies;
      if (forged) await travel(slip, CHEAT, CHECKS, 850);
      else {
        await travel(slip, VOTE, SEAL, 700);
        light(seal);
        await travel(envelope, SEAL, CHECKS, 850);
      }
      if (onArrive(forged)) {
        light(good);
        await Promise.all(sealedCopies.map((copy, i) => travel(copy, CHECKS, COPIES[i], 950)));
        await Promise.all(stored.map(light));
      } else {
        light(bad);
        await go(
          forged ? slip : envelope,
          [
            { transform: `${at(CHECKS)} rotate(0deg)`, opacity: 1 },
            { transform: `${at([304, 250])} rotate(40deg)`, opacity: 1, offset: 0.6 },
            { transform: `${at([352, 262])} rotate(75deg)`, opacity: 0 },
          ],
          1300,
          "cubic-bezier(0.16, 1, 0.3, 1)",
        );
      }
      gone.current();
    })().catch(() => {});

    return () => running.forEach((animation) => animation.cancel());
  }, [forged, onArrive]);

  return (
    <g ref={group} fill="none" stroke="currentColor">
      <Light around={SEAL} size={STEP} className="text-amber-500 dark:text-amber-400" />
      <Light around={CHECKS} size={STEP} className="text-emerald-500 dark:text-emerald-400" />
      <Light around={CHECKS} size={STEP} className="text-rose-500" />
      {COPIES.map((copy) => (
        <Light key={copy[0]} around={copy} size={COPY} className="text-sky-500 dark:text-sky-400" />
      ))}
      <g opacity="0" strokeWidth="2.2" strokeLinecap="round" className={forged ? "text-rose-600 dark:text-rose-400" : "text-primary"}>
        <rect x="-11" y="-13.5" width="22" height="27" rx="3" className="fill-background" />
        <path d={forged ? "M-5 -5 5 5 M5 -5 -5 5" : "M-5.5 0.5 -1.5 4.5 5.5 -4.5"} />
      </g>
      {COPIES.map((copy) => (
        <g key={copy[0]} opacity="0" strokeWidth="2.2" strokeLinejoin="round" className="text-amber-600 dark:text-amber-400">
          <rect x="-15" y="-10.5" width="30" height="21" rx="3" className="fill-background" />
          <path d="M-14 -9 0 2.5 14 -9" />
        </g>
      ))}
    </g>
  );
}

function Light({ around: [x, y], size: [width, height], className }: { around: Point; size: Point; className: string }) {
  return (
    <rect
      opacity="0"
      x={x - width / 2}
      y={y - height / 2}
      width={width}
      height={height}
      rx="13"
      strokeWidth="6"
      className={className}
    />
  );
}
