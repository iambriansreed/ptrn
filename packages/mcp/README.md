# @ptrn/mcp

A [Model Context Protocol](https://modelcontextprotocol.io) server for the ptrn design system. Connect it to a coding assistant, ask for an interface, and the assistant builds it from real `@ptrn/react` components, `@ptrn/icons` icons and `@ptrn/styles` tokens, then checks its own work.

## Connect

Claude Code:

```bash
claude mcp add ptrn -- npx -y @ptrn/mcp
```

Any client that takes a Model Context Protocol server configuration (Claude Desktop, Cursor, and others):

```json
{
    "mcpServers": {
        "ptrn": {
            "command": "npx",
            "args": ["-y", "@ptrn/mcp"]
        }
    }
}
```

A client that takes a web address instead of a command can use the hosted server, which needs nothing installed:

```bash
claude mcp add --transport http ptrn https://mcp.ptrn.iambrian.com/mcp
```

Then ask for what you want: "Build a sign-in form with an email field, a password field and a primary submit button." The `build_ui` prompt runs the whole loop. It is also available as a slash command in clients that show a server's prompts.

## What it gives the assistant

| Tool                | What it does                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `list_components`   | Every component with a one-line description.                                                                |
| `search_components` | Finds components by name or purpose ("date picker", "modal").                                               |
| `get_component`     | Props with types, allowed values and defaults, the import path, dependencies and a usage example.           |
| `search_icons`      | Finds icons by name or meaning, with the import path and named export.                                      |
| `get_tokens`        | Custom properties with light and dark values. Call with no `kind` to list the groups.                       |
| `get_guidelines`    | Setup, imports, token and accessibility rules.                                                              |
| `validate_code`     | Checks `.tsx` code, or a stylesheet with `language: "css"`, and suggests a fix for each problem. See below. |

`validate_code` reports:

- imports from `@ptrn/react` or `@ptrn/icons` that do not exist, imports through the library's internal `-/` alias, and icons imported without their `Svg` prefix;
- components used without an import;
- props a component does not have, values outside a prop's allowed set, and missing required props;
- `var()` of a ptrn custom property that does not exist (`--theme-*`, `--usa-*`, `--component-*`, `--z-index-*` and the like; the app's own custom properties are not checked), with the closest token as the fix;
- hardcoded colors, and pixel spacing that has a token;
- native elements that have a ptrn component (`<button>` for `Button`).

With `language: "css"` it checks a CSS or SCSS stylesheet for the same token, color and spacing problems.

Nothing here calls a language model. The assistant you already use writes the code, and this server gives it the design system and checks the result.

## Versions

Every `@ptrn/react` release ships a `catalog.json` that describes it, and every result carries its version.

- Run in a project, the server answers from the installed `@ptrn/react`'s `catalog.json`, so it describes the version the project uses whatever version of `@ptrn/mcp` runs it. In a project without `@ptrn/react`, it answers from the catalog it was built with.
- The hosted server serves the latest release at `/mcp` and any release at `/v<version>/mcp` (`/v0.0.2/mcp`), reading each release's `catalog.json` from npm.
- Without a server, the docs site has the same data as JSON: `https://ptrn.iambrian.com/catalog/index.json`, and a `/v<version>/catalog/` folder for each release, listed in `/catalog/versions.json`. Searching and `validate_code` need a server.

`validate_code` parses TSX with TypeScript's compiler API, which TypeScript 7 (the native port) does not have, so the server depends on TypeScript 5.9 itself. In a project on TypeScript 7, npm installs that 5.9 privately under `@ptrn/mcp`; the project's own TypeScript is not used or changed.

## Development

```bash
npm run build:data   # snapshot components, icons and tokens into data/
npm run build        # build:data, then compile to dist/
npm test             # unit tests, plus a real MCP client against the real server over stdio and HTTP
npm run lint         # typecheck
```

`build:data` reads `docs/src/meta/data.json` (generating it with `npm run meta` if it is missing), `packages/icons/icon-aliases.json` and the `packages/styles` token and theme stylesheets. It runs `validate_code` over each docs usage example. One that disagrees with its component's props is not served, and the build fails and lists it, so it is fixed where it lives (the component's `@example` JSDoc) instead of quietly disappearing.

`scripts/agent-docs.ts` renders `DESIGN.md` and `llms.txt` from the same catalog, the guide, the server's tools and the validator's rules. The docs site serves both at its root, and `@ptrn/react` ships DESIGN.md. `scripts/catalog-files.ts` renders the catalog as the docs site's JSON files. `@ptrn/react`'s `prepack` writes its `catalog.json` with `scripts/build-data.ts catalog.json`.

`src/http.ts` is the hosted server (`src/core/http.ts`); its Railway deployment is in [`mcp/`](../../mcp).
