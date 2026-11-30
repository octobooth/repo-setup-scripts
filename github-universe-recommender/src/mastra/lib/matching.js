// Pure, dependency-free matching logic (testable with node:test).

const LEVELS = { beginner: 0, intermediate: 1, advanced: 2 };

export function parseProfile(raw) {
  const interests = [...new Set(
    (Array.isArray(raw.interests) ? raw.interests : String(raw.interests ?? "").split(","))
      .map((s) => String(s).trim().toLowerCase())
      .filter(Boolean),
  )];
  const level = String(raw.experienceLevel ?? "").trim().toLowerCase();
  if (!(level in LEVELS)) throw new Error(`experienceLevel must be one of: ${Object.keys(LEVELS).join(", ")}`);
  const availableMinutes = Number(raw.availableMinutes);
  if (!Number.isFinite(availableMinutes) || availableMinutes <= 0) throw new Error("availableMinutes must be a positive number");
  return { interests, role: String(raw.role ?? "").trim().toLowerCase(), experienceLevel: level, availableMinutes };
}

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function durationMinutes(session) {
  return toMinutes(session.end) - toMinutes(session.start);
}

export function scoreSession(session, profile) {
  const reasons = [];
  let score = 0;
  const hits = session.tags.filter((t) => profile.interests.some((i) => t.includes(i) || i.includes(t)));
  if (hits.length) {
    score += hits.length * 3;
    reasons.push(`matches interests: ${hits.join(", ")}`);
  }
  if (profile.role && session.roles.includes(profile.role)) {
    score += 2;
    reasons.push(`relevant to ${profile.role}s`);
  }
  const gap = Math.abs(LEVELS[session.level] - LEVELS[profile.experienceLevel]);
  if (gap === 0) {
    score += 2;
    reasons.push(`${session.level} level fits`);
  } else if (gap === 2) {
    score -= 2;
  }
  return { session, score, reasons };
}

export function matchSessions(sessions, profile, limit = 10) {
  return sessions
    .map((s) => scoreSession(s, profile))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.session.id.localeCompare(b.session.id))
    .slice(0, limit);
}

const overlaps = (a, b) =>
  a.day === b.day && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);

// Greedy: take highest-scoring matches that fit the time budget and don't clash.
export function buildAgenda(matches, availableMinutes) {
  const picked = [];
  let used = 0;
  for (const m of matches) {
    const d = durationMinutes(m.session);
    if (used + d > availableMinutes) continue;
    if (picked.some((p) => overlaps(p.session, m.session))) continue;
    picked.push(m);
    used += d;
  }
  picked.sort((a, b) => a.session.day - b.session.day || toMinutes(a.session.start) - toMinutes(b.session.start));
  return { items: picked, totalMinutes: used };
}
