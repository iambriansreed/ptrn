# AI & MCP server

A coding assistant that builds an interface with ptrn should do what a person reading these docs does: reach for a
real component, pass only the props it takes, import icons by their real names, and style with tokens. ptrn gives
assistants four ways to learn the system, all built from the same component metadata as this site, so none of them
can say something the packages do not do.

## The Model Context Protocol server

`@ptrn/mcp` is a [Model Context Protocol](https://modelcontextprotocol.io) server. Connected to a coding assistant
(Claude, Cursor, or any other assistant that supports the protocol), it gives the assistant the whole catalog: every
component's props with their types, allowed values and defaults, the import path, a usage example and the behavior
spec; the icons; the tokens with their value in each theme; and the rules for building with ptrn. Its `validate_code`
tool checks the React code the assistant wrote and returns a suggested fix for each problem: an import that does not
exist, a prop the component does not have, a value outside a prop's allowed set, a hardcoded color or pixel spacing
that has a token, a raw `<button>` where `Button` exists.

The assistant writes the code; the server supplies the system and checks the result. Nothing on the server calls a
language model, so there is no key or cost. The hosted server allows 60 requests a minute from one address, plenty for an
assistant at work; the npx server has no limit.

Connect it to Claude Code with one command:

```bash
claude mcp add ptrn -- npx -y @ptrn/mcp
```

Claude Desktop has no command for this: it reads a config file. Follow the steps in [Claude Desktop](#claude-desktop)
below. Cursor and other assistants take the same `mcpServers` entry shown there in their own server settings.

Then ask for an interface in plain language: "Build a sign-in form with an email field, a password field and a primary
submit button." The server's `build_ui` prompt has the assistant search the components, read each one it plans to use,
write the code, run `validate_code` and fix every issue before it answers.

Until `@ptrn/mcp` is on npm, run it from a clone: `npm run build --workspace @ptrn/mcp`, then give the assistant
`node packages/mcp/dist/stdio.js` as the command.

Run in a project, the server answers from the `catalog.json` that the installed `@ptrn/react` ships, so it describes
the version the project uses, whatever version of `@ptrn/mcp` runs it. In a project that has not installed
`@ptrn/react` yet, it answers from the catalog it was built with.

### Claude Desktop

Claude Desktop starts the server itself from a config file, `claude_desktop_config.json`. It needs Node.js 22 or
later on the computer, because it runs the server with `npx`.

1. Open Claude Desktop's settings: on macOS, the **Claude** menu in the menu bar, then **Settings…**; on Windows,
   **File**, then **Settings**. Choose **Developer** in the sidebar, then **Edit Config**. That opens the config file,
   creating it if needed:
    - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
    - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
2. Add `ptrn` to `mcpServers`. In an empty file, paste the whole snippet. If the file already has an `mcpServers`
   object, add only the `"ptrn"` entry beside the servers already in it.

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

3. Save the file, then quit Claude Desktop completely (closing the window is not enough) and open it again.
4. Check that it connected: click **+** at the bottom of the chat box and open **Connectors**. `ptrn` is listed with
   its tools. If it is missing, Claude Desktop's log for it is `~/Library/Logs/Claude/mcp-server-ptrn.log` on macOS.

Until `@ptrn/mcp` is on npm, point Claude Desktop at a clone instead, with the absolute path to the built server:

```json
{
    "mcpServers": {
        "ptrn": {
            "command": "node",
            "args": ["/absolute/path/to/ptrn/packages/mcp/dist/stdio.js"]
        }
    }
}
```

Claude Desktop does not start the server inside a project, so it answers from the catalog the server was built with
rather than from a project's installed `@ptrn/react`.

To skip Node.js and the config file, add [the hosted server](#the-hosted-server) as a custom connector instead:
**Settings**, then **Connectors**, then **Add custom connector**, with `https://mcp.ptrn.iambrian.com/mcp` as the URL
and no sign-in.

### The hosted server

For an assistant that takes a web address instead of a command, the same server runs at
`https://mcp.ptrn.iambrian.com`. `/mcp` serves the latest release and `/v<version>/mcp` serves one release, so a
project can match the version it installed:

```bash
claude mcp add --transport http ptrn https://mcp.ptrn.iambrian.com/mcp
```

It reads each release's `catalog.json` from npm, so a new release is served without a redeploy. It needs no sign-in:
everything it serves is public.

The usage example on each component page is one an assistant will copy, so each is held to the same check. Building
the server's data runs `validate_code` over every example, and the build fails on one that disagrees with its
component's props.

## The catalog as JSON

An assistant that can fetch a web address but has no server connected can read the same data as JSON files.
[/catalog/index.json](/catalog/index.json) lists every component with its import path and the address of its own
file, which holds its props with their types, allowed values and defaults, the usage example and the behavior spec.
It also links the icons file and a file for each token group, with every token's value in each theme.

`/catalog/` describes this site's build. Each published release also has its own folder, `/v<version>/catalog/`,
rebuilt on every deploy from the `catalog.json` that release ships on npm, and
[/catalog/versions.json](/catalog/versions.json) lists them. Searching and `validate_code` need the server: a file
cannot rank a query or check code.

## llms.txt and DESIGN.md

[/llms.txt](/llms.txt) is the index of this site for language models, in the
[llms.txt](https://llmstxt.org) format: what ptrn is, the rules that matter most, and a link to every component page
with its import path, grouped by phase.

[/DESIGN.md](/DESIGN.md) is the whole system in one file: setup for React and for Web Components, how to connect the
Model Context Protocol server, the rules for building with ptrn, every rule `validate_code` enforces, the token tiers
and how tokens are named, and every component with its import path. `@ptrn/react` ships the same file, so an assistant
working in an app finds it at `node_modules/@ptrn/react/DESIGN.md`.

Both files and the catalog are generated when the site is built, from the data the server serves: the component metadata, the
server's guide and tools, and the validator's rules. When a component, a rule or a tool changes, they change with it.

## Agent-Ready signals

The Agent-Ready Design Systems Index scores a design system on five signals. Wrappers and third-party shims do not
count. Where ptrn stands:

| Signal                         | Status      | Notes                                                                                                                                                                                                                                          |
| ------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Model Context Protocol server  | Built       | `@ptrn/mcp` runs over standard input and output and publishes to npm with the other `@ptrn` packages. The same server is hosted at `https://mcp.ptrn.iambrian.com/mcp` for assistants that only take a web address.                            |
| llms.txt                       | Done        | [/llms.txt](/llms.txt), with [/DESIGN.md](/DESIGN.md) beside it, generated at build time.                                                                                                                                                      |
| Tokens in the standard format  | Done        | The Figma plugin exports the U.S. Web Design System Design Kit variables as token files in the standard design token format. `@ptrn/styles` builds its stylesheets from them and ships them as `@ptrn/styles/tokens/*.tokens.json`.            |
| Installable component registry | Not started | A `registry.json` the shadcn command-line tool can install from, and an agent skill that teaches the import paths, the token rules and the validator.                                                                                          |
| Code Connect                   | Not started | Figma Code Connect mappings, so Figma's own Model Context Protocol server hands assistants real `@ptrn/react` imports. They need a ptrn component library in Figma; the U.S. Web Design System Design Kit alone has no ptrn components to map. |
