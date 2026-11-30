import { Mastra } from "@mastra/core";
import { recommendationAgent } from "./agents/recommendation-agent.js";
import { sessionRecommenderWorkflow } from "./workflows/session-recommender.js";

export const mastra = new Mastra({
  agents: { recommendationAgent },
  workflows: { sessionRecommenderWorkflow },
});
