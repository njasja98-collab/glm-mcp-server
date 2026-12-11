import { createServer } from "node:http";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import * as z from "zod/v4";

const PORT = Number(process.env.PORT || 10000);
const GLM_BASE_URL = (process.env.GLM_BASE_URL || "https://glm.claude-api.io/v1").replace(/\/$/, "");
const GLM_API_KEY = process.env.GLM_API_KEY;
const GLM_MODEL = process.env.GLM_MODEL || "glm-5.3-flash";

if (!GLM_API_KEY) {
  console.warn("GLM_API_KEY is not configured yet; /health will work but ask_glm will return an error.");
}

const handler = createMcpHandler(() => {
  const mcp = new McpServer({
    name: "glm",
    version: "1.0.0"
  });

  mcp.registerTool(
    "ask_glm",
    {
      title: "Ask GLM",
      description: "Send a prompt to GLM through the configured OpenAI-compatible API.",
      inputSchema: z.object({
        prompt: z.string().min(1).describe("User prompt to send to GLM"),
        model: z.string().min(1).optional().describe("Optional GLM model override"),
        system: z.string().optional().describe("Optional system prompt")
      })
    },
    async ({ prompt, model, system }) => {
      if (!GLM_API_KEY) {
        return {
          isError: true,
          content: [{ type: "text", text: "GLM_API_KEY is not configured on the server." }]
        };
      }

      const messages = [];
      if (system) messages.push({ role: "system", content: system });
      messages.push({ role: "user", content: prompt });

      const response = await fetch(`${GLM_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GLM_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model || GLM_MODEL,
          messages
        })
      });

      const raw = await response.text();

      if (!response.ok) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `GLM API error ${response.status}: ${raw.slice(0, 2000)}`
          }]
        };
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return {
          isError: true,
          content: [{ type: "text", text: "GLM API returned non-JSON response." }]
        };
      }

      const text =
        data?.choices?.[0]?.message?.content ??
        data?.choices?.[0]?.text ??
        "";

      if (!text) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: "GLM API returned no assistant content."
          }]
        };
      }

      return {
        content: [{ type: "text", text: String(text) }]
      };
    }
  );

  return mcp;
}, { responseMode: "json" });

const mcpHandler = toNodeHandler(handler);

const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "glm-mcp-server" }));
    return;
  }

  if (req.url === "/mcp") {
    void mcpHandler(req, res);
    return;
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`GLM MCP listening on 0.0.0.0:${PORT}`);
});
