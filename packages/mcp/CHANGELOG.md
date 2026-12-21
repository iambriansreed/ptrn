# @ptrn/mcp

## 0.1.0

### Minor Changes

- 3699bbe: First public release. A Model Context Protocol server (`ptrn-mcp`, over standard input and output) that gives coding assistants the component catalog with props and examples, icon search, the tokens, the consumer guide, and `validate_code`, which checks generated code against the design system. Run in a project, it answers from the `catalog.json` the installed `@ptrn/react` ships, so it describes the version the project uses. `dist/http.js` serves the same tools over HTTP, for any published release at `/v<version>/mcp`.
