import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseProfile, matchSessions, buildAgenda, toMinutes } from "../src/mastra/lib/matching.js";

const sessions = JSON.parse(readFileSync(new URL("../data/sessions.json", import.meta.url), "utf8"));

test("parseProfile normalizes and validates", () => {
  const p = parseProfile({ interests: " Copilot, AI ,copilot", role: "Developer", experienceLevel: "Beginner", availableMinutes: 120 });
  assert.deepEqual(p.interests, ["copilot", "ai"]);
  assert.equal(p.role, "developer");
  assert.throws(() => parseProfile({ interests: "x", experienceLevel: "guru", availableMinutes: 60 }));
  assert.throws(() => parseProfile({ interests: "x", experienceLevel: "beginner", availableMinutes: 0 }));
});

test("matchSessions ranks interest and level matches first", () => {
  const p = parseProfile({ interests: ["security"], role: "security engineer", experienceLevel: "intermediate", availableMinutes: 300 });
  const m = matchSessions(sessions, p);
  assert.ok(["s04", "s05"].includes(m[0].session.id));
  assert.ok(m.every((x) => x.score > 0));
});

test("buildAgenda respects time budget and avoids overlaps", () => {
  const p = parseProfile({ interests: ["copilot", "ai", "agents"], role: "developer", experienceLevel: "intermediate", availableMinutes: 100 });
  const { items, totalMinutes } = buildAgenda(matchSessions(sessions, p), p.availableMinutes);
  assert.ok(totalMinutes <= 100);
  assert.ok(items.length > 0);
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1].session, b = items[i].session;
    assert.ok(a.day < b.day || toMinutes(a.end) <= toMinutes(b.start));
  }
});
