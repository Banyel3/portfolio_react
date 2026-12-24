import assert from "node:assert/strict";
import { test } from "node:test";
import { CLOSED, FORGERIES, isOpen, KEYS, play, sealed, start } from "../lib/ballot-box.ts";

const turn = (box, ...keys) => keys.reduce((b, key) => play(b, { type: "turn", key }), box);

test("two keys leave the total locked, and any three open it", () => {
  for (let a = 0; a < KEYS; a++)
    for (let b = a + 1; b < KEYS; b++) {
      assert.equal(isOpen(turn(start, a, b)), false);
      for (let c = b + 1; c < KEYS; c++) assert.equal(isOpen(turn(start, a, b, c)), true);
    }
});

test("turning a key back locks the total again", () => {
  assert.equal(isOpen(turn(start, 0, 1, 2, 1)), false);
});

test("a vote adds one to the pick it holds and to nothing else", () => {
  const box = play(start, { type: "vote", pick: 2 });
  assert.deepEqual(box.counts, [490, 180, 171, 160]);
  assert.equal(sealed(box), 1001);
  assert.equal(box.refused, 0);
});

test("every kind of forged ballot is turned away and never counted", () => {
  let box = start;
  const reasons = FORGERIES.map(() => (box = play(box, { type: "cheat" })).reason);
  assert.deepEqual(reasons, [...FORGERIES]);
  assert.equal(box.refused, FORGERIES.length);
  assert.equal(sealed(box), 1000);
});

test("no vote gets in once the total is open", () => {
  const box = play(turn(start, 0, 2, 4), { type: "vote", pick: 0 });
  assert.equal(sealed(box), 1000);
  assert.equal(box.reason, CLOSED);
});
