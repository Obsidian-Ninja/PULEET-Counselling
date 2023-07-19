import assert from "node:assert/strict";
import { allocate } from "./controllers/allocate.js";
const candidates = [
  { id: 1, category: "SC" },
  { id: 2, category: "OPEN" },
  { id: 3, category: "OPEN" },
];
const prefs = [
  { candidateId: 1, branchId: 1, locked: true, priority: 1 },
  { candidateId: 2, branchId: 2, locked: true, priority: 1 },
  { candidateId: 3, branchId: 2, locked: false, priority: 1 },
  { candidateId: 1, branchId: 2, locked: true, priority: 2 },
];
const matrix = [
  { branchId: 1, category: "SC", seats: 1 },
  { branchId: 2, category: "OPEN", seats: 1 },
];
const run = (policy, prior = []) =>
  allocate(candidates, prefs, matrix, prior, prior.length ? 2 : 1, policy);
const a = run("open-first");
assert.deepEqual(
  a.offers.map((x) => x.branchId),
  [2],
);
assert.equal(a.considered, 2);
const b = run("choice-first");
assert.deepEqual(
  b.offers.map((x) => x.branchId),
  [1, 2],
);
assert.equal(new Set(b.offers.map((x) => x.candidateId)).size, 2);
assert(b.vacancies.every((v) => v.remaining === 0));
const c = run("choice-first", [{ ...a.offers[0], decision: "Accepted" }]);
assert.equal(c.offers.length, 1);
const d = run("choice-first", [{ ...a.offers[0], decision: "Withdrawn" }]);
assert.deepEqual(
  d.offers.map((x) => x.candidateId),
  [2],
);
assert.equal(matrix[1].seats, 1);
console.log("Allocation checks passed.");
