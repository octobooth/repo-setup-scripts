import { mastra } from "./mastra/index.js";

const run = await mastra.getWorkflow("sessionRecommenderWorkflow").createRun();
const result = await run.start({
  inputData: {
    interests: ["copilot", "security", "agents"],
    role: "developer",
    experienceLevel: "intermediate",
    availableMinutes: 240,
  },
});
console.log(JSON.stringify(result, null, 2));
