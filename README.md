# GLM MCP Server

Private MCP bridge for ChatGPT -> GLM.

## Endpoints

- MCP: `/mcp`
- Health: `/health`

## Render environment

Required:
- `GLM_API_KEY`

Defaults:
- `GLM_BASE_URL=https://glm.claude-api.io/v1`
- `GLM_MODEL=glm-5.3-flash`

Tool:
- `ask_glm(prompt, model?, system?)`

Never commit the API key to GitHub.
