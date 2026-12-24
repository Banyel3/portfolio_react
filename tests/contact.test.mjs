import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, describe, test } from "node:test";
import { demoRequest } from "../lib/demo-request.ts";

const world = (globalThis.world = {});
const module = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
const stand_ins = {
  "next/server": module("export const NextResponse = Response; export const after = (work) => world.afterwards.push(work);"),
  "@/lib/prisma": module("export const prisma = { contactMessage: world.table };"),
};
registerHooks({
  resolve(name, context, next) {
    if (stand_ins[name]) return { url: stand_ins[name], shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`../${name.slice(2)}.ts`, import.meta.url).href, context);
    return next(name, context);
  },
});

const step = async (name) => {
  if (world.database === "stopped") throw new Error("the database is not available");
  if (world.database === "silent") await new Promise(() => {});
  if (world.database === "stops before the last step" && name === "update") throw new Error("connection closed");
};
world.table = {
  async create({ data }) {
    await step("create");
    const row = { id: String(world.nextId++), sent: false, createdAt: new Date(), ...data };
    world.rows.push(row);
    return row;
  },
  async count({ where }) {
    await step("count");
    return world.rows.filter((r) => (where.ip ?? r.ip) === r.ip && r.createdAt >= where.createdAt.gte).length;
  },
  async update({ where, data }) {
    await step("update");
    Object.assign(world.rows.find((r) => r.id === where.id), data);
  },
  async delete({ where }) {
    await step("delete");
    world.rows = world.rows.filter((r) => r.id !== where.id);
  },
};
globalThis.fetch = async (url, { body }) => {
  assert.equal(url, "https://api.resend.com/emails");
  if (world.email === "unreachable") throw new TypeError("fetch failed");
  if (world.email === "refuses") return new Response("no", { status: 500 });
  world.sent.push(JSON.parse(body));
  return Response.json({ id: "1" });
};

let POST;
let run = 0;
beforeEach(async () => {
  process.env.RESEND_API_KEY = "test";
  Object.assign(world, { database: "works", email: "works", rows: [], sent: [], afterwards: [], nextId: 1 });
  ({ POST } = await import(`../app/api/contact/route.ts?run=${run++}`));
});

async function send(fields = {}, ip = "203.0.113.7") {
  const body = { name: "Sam Client", email: "sam@example.com", message: "Can you build us a booking system?", ...fields };
  const res = await POST(new Request("http://site/api/contact", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));
  await Promise.race([Promise.all(world.afterwards.splice(0).map((work) => work())), new Promise((done) => setTimeout(done, 50))]);
  return { status: res.status, ...(await res.json()) };
}

describe("a message goes out exactly once, or the visitor is told to email directly", () => {
  for (const [database, email, status, rows] of [
    ["works", "works", 200, [true]],
    ["stopped", "works", 200, []],
    ["silent", "works", 200, []],
    ["stops before the last step", "works", 200, [false]],
    ["works", "refuses", 502, [false]],
    ["works", "unreachable", 502, [false]],
    ["stopped", "refuses", 502, []],
  ]) {
    test(`database ${database}, email service ${email}`, async () => {
      Object.assign(world, { database, email });
      const answer = await send();
      assert.equal(answer.status, status);
      assert.equal(world.sent.length, status === 200 ? 1 : 0);
      if (status !== 200) assert.match(answer.error, /email me directly/i);
      assert.deepEqual(world.rows.map((r) => r.sent), rows);
    });
  }
});

for (const database of ["works", "stopped"]) {
  describe(`limits hold when the database is ${database === "works" ? "working" : database}`, () => {
    test("three messages an hour from one visitor", async () => {
      world.database = database;
      for (let i = 0; i < 3; i++) assert.equal((await send()).status, 200);
      assert.equal((await send()).status, 429);
      assert.equal((await send({}, "203.0.113.8")).status, 200);
      assert.equal(world.sent.length, 4);
    });
    test("twenty messages a day in total", async () => {
      world.database = database;
      for (let i = 0; i < 20; i++) assert.equal((await send({}, `198.51.100.${i}`)).status, 200);
      assert.equal((await send({}, "198.51.100.99")).status, 429);
      assert.equal(world.sent.length, 20);
    });
  });
}

test("incomplete messages and robots that fill the hidden field are turned away", async () => {
  for (const fields of [{ email: "not an address" }, { message: "hi" }, { company: "Spam Ltd" }]) assert.equal((await send(fields)).status, 400);
  assert.equal(world.sent.length + world.rows.length, 0);
});

test("the email bar under the thesis sends a request, even for a very long address", async () => {
  for (const email of ["sam@example.com", `${"a".repeat(60)}@${"b".repeat(60)}.${"c".repeat(60)}.com`]) {
    assert.equal((await send(demoRequest(email, ""))).status, 200);
  }
  assert.match(JSON.stringify(world.sent), /thesis election/);
  assert.equal((await send(demoRequest("sam@example.com", "Spam Ltd"))).status, 400);
});
