import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import sessionsData from "../../../data/sessions.json" with { type: "json" };
import { buildAgenda, matchSessions, parseProfile, type Session } from "../lib/matching.js";

const sessions = sessionsData as Session[];

const sessionSchema = z.object({
  id: z.string(), title: z.string(), track: z.string(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  day: z.number(), start: z.string(), end: z.string(),
  tags: z.array(z.string()), roles: z.array(z.string()),
});
const profileSchema = z.object({
  interests: z.array(z.string()),
  role: z.string(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  availableMinutes: z.number(),
});
const matchSchema = z.object({ session: sessionSchema, score: z.number(), reasons: z.array(z.string()) });

const parseProfileStep = createStep({
  id: "parse-attendee-profile",
  inputSchema: z.object({
    interests: z.union([z.string(), z.array(z.string())]),
    role: z.string(),
    experienceLevel: z.string(),
    availableMinutes: z.number(),
  }),
  outputSchema: profileSchema,
  execute: async ({ inputData }) => parseProfile(inputData) as z.infer<typeof profileSchema>,
});

const matchSessionsStep = createStep({
  id: "match-sessions",
  inputSchema: profileSchema,
  outputSchema: z.object({ profile: profileSchema, matches: z.array(matchSchema) }),
  execute: async ({ inputData }) => ({
    profile: inputData,
    matches: matchSessions(sessions, inputData),
  }),
});

const buildAgendaStep = createStep({
  id: "build-agenda",
  inputSchema: z.object({ profile: profileSchema, matches: z.array(matchSchema) }),
  outputSchema: z.object({ agenda: z.array(matchSchema), totalMinutes: z.number(), summary: z.string() }),
  execute: async ({ inputData, mastra }) => {
    const { items, totalMinutes } = buildAgenda(inputData.matches, inputData.profile.availableMinutes);
    let summary = "";
    const agent = mastra?.getAgent("recommendationAgent");
    if (agent && items.length && process.env.OPENAI_API_KEY) {
      const res = await agent.generate(
        `Attendee: ${JSON.stringify(inputData.profile)}\nAgenda: ${JSON.stringify(items)}`,
      );
      summary = res.text;
    }
    return { agenda: items, totalMinutes, summary };
  },
});

export const sessionRecommenderWorkflow = createWorkflow({
  id: "session-recommender",
  inputSchema: parseProfileStep.inputSchema,
  outputSchema: buildAgendaStep.outputSchema,
})
  .then(parseProfileStep)
  .then(matchSessionsStep)
  .then(buildAgendaStep)
  .commit();
