import { Agent } from "@mastra/core/agent";

// Turns a computed agenda into a friendly, personalized write-up.
export const recommendationAgent = new Agent({
  id: "recommendation-agent",
  name: "Session Recommendation Agent",
  instructions: `You are a GitHub Universe conference concierge.
You receive an attendee profile and a pre-computed agenda of sessions with match reasons.
Write a short, friendly summary explaining why each session suits the attendee.
Only mention sessions provided; never invent sessions, times, or speakers.`,
  model: "openai/gpt-5.1",
});
