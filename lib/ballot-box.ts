// The toy election behind the drawing in the Thesis section. Its counts and refusals are the ones
// from the recorded election in chapter 4 of the paper: 1,000 made-up voters, five forged ballots.
export const KEYS = 5;
export const NEEDED = 3;
export const FORGERIES = [
  "this voter has already voted",
  "home-made voter pass",
  "two picks on one ballot",
  "broken seal",
  "can't be read",
] as const;
export const CLOSED = "voting is closed";

export type Box = { counts: number[]; turned: number[]; refused: number; reason: string | null };
export type Move = { type: "vote"; pick: number } | { type: "cheat" } | { type: "turn"; key: number };

export const start: Box = { counts: [490, 180, 170, 160], turned: [], refused: 0, reason: null };

export const sealed = (box: Box) => box.counts.reduce((sum, n) => sum + n, 0);
export const isOpen = (box: Box) => box.turned.length >= NEEDED;

export function play(box: Box, move: Move): Box {
  if (move.type === "turn") {
    const turned = box.turned.includes(move.key)
      ? box.turned.filter((key) => key !== move.key)
      : [...box.turned, move.key];
    return { ...box, turned };
  }
  if (isOpen(box)) return { ...box, refused: box.refused + 1, reason: CLOSED };
  if (move.type === "cheat") {
    return { ...box, refused: box.refused + 1, reason: FORGERIES[box.refused % FORGERIES.length] };
  }
  return { ...box, counts: box.counts.map((n, i) => (i === move.pick ? n + 1 : n)) };
}
