import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./server.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const envPath = [
  path.resolve(here, "../../.env"),
  path.resolve(here, "../../../../../.env")
].find((candidate) => existsSync(candidate));

if (envPath) process.loadEnvFile(envPath);

app.get("/api/dev-config", (_request, response) => {
  response.json({
    jiraBaseUrl: process.env.JIRA_BASE_URL || "",
    jiraEmail: process.env.JIRA_EMAIL || "",
    jiraToken: process.env.JIRA_TOKEN || "",
    groqApiKey: process.env.GROQ_API_KEY || ""
  });
});

const port = Number(process.env.PORT || 3001);

app.listen(port, "127.0.0.1", () => {
  console.log(`Backend listening on http://127.0.0.1:${port}`);
});
