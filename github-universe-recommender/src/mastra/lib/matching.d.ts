export interface Session {
  id: string; title: string; track: string; level: "beginner" | "intermediate" | "advanced";
  day: number; start: string; end: string; tags: string[]; roles: string[];
}
export interface Profile {
  interests: string[]; role: string; experienceLevel: "beginner" | "intermediate" | "advanced"; availableMinutes: number;
}
export interface Match { session: Session; score: number; reasons: string[] }
export function parseProfile(raw: Record<string, unknown>): Profile;
export function toMinutes(hhmm: string): number;
export function durationMinutes(session: Session): number;
export function scoreSession(session: Session, profile: Profile): Match;
export function matchSessions(sessions: Session[], profile: Profile, limit?: number): Match[];
export function buildAgenda(matches: Match[], availableMinutes: number): { items: Match[]; totalMinutes: number };
