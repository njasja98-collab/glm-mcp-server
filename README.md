# GLM MCP Server

Private MCP bridge for ChatGPT -> GLM.

## MCP endpoint

`/mcp`

## Health

`/health`

## Required Render environment variable

`GLM_API_KEY`

Do not commit the API key to this repository.

Default API:
- Base URL: `https://glm.claude-api.io/v1`
- Model: `glm-5.3-flash`

Tool:
- `ask_glm(prompt, model?, system?)`
