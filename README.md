# ptrn

A monorepo for the Pattern Design System: React components, Web Components, icons, styles, and the docs site that documents them.

## Packages

| Path                                 | Package             | Description                                                                                     |
| ------------------------------------ | ------------------- | ----------------------------------------------------------------------------------------------- |
| [`packages/react`](packages/react)   | `@ptrn/react`       | The React component library.                                                                    |
| [`packages/web`](packages/web)       | `@ptrn/web`         | Framework-free Web Components (Lit). Element list in [README](packages/web/).                   |
| [`packages/icons`](packages/icons)   | `@ptrn/icons`       | The icon set: the U.S. Web Design System icons.                                                 |
| [`packages/styles`](packages/styles) | `@ptrn/styles`      | The U.S. Web Design System design tokens and themes, plus the shared reset.                     |
| [`packages/mcp`](packages/mcp)       | `@ptrn/mcp`         | Model Context Protocol server for coding assistants: components, tokens, icons and a validator. |
| [`docs`](docs)                       | `ptrn-docs`         | The documentation and demo site, built with the packages above.                                 |
| [`figma-plugin`](figma-plugin)       | `ptrn-figma-plugin` | Figma plugin that exports design tokens for `@ptrn/styles`.                                     |

## Installing

```bash
npm install @ptrn/react   # React components
npm install @ptrn/web     # Web Components, no React needed
claude mcp add ptrn -- npx -y @ptrn/mcp   # MCP server for AI coding tools
claude mcp add --transport http ptrn https://mcp.ptrn.iambrian.com/mcp   # or the hosted one
```

Both take their design tokens from the `@ptrn/styles` stylesheets on the page (see [Theme](#theme)). No `.npmrc` or token is needed.

## Getting started

```bash
npm install
```

This is an npm workspace, so `@ptrn/react`, `@ptrn/web`, `@ptrn/icons`, and `@ptrn/styles` are linked from `packages/` automatically. No `npm link` is needed.

```bash
npm run build      # build icons, react, then web
npm run dev        # run the docs site against the local packages
npm run lint       # lint every workspace that defines a lint script
npm run test       # test every workspace that defines a test script
```

## Theme

The styles use the U.S. Web Design System design tokens, exported from its Design Kit in Figma. There are seven themes: `default` and `project-theme` from the kit, and five color themes ptrn derives from `default` (`forest`, `lagoon`, `plum`, `berry` and `clay`), each with its own palette and corner shape. Every theme also has a dark version, named with `-dark` (`default-dark`, `forest-dark` and so on). Load the tokens, then one theme:

```css
@import '@ptrn/styles/tokens.css';
@import '@ptrn/styles/themes/default.css';
```

Or, in React, wrap the app in `UIProvider`, which loads the tokens and themes and picks one with `data-uswds-theme` on `<html>`:

```tsx
import { UIProvider } from '@ptrn/react/UIProvider';
```

## Attribution

ptrn is released under the [MIT License](LICENSE). See [NOTICE.md](NOTICE.md) for where this code came from and for the licenses of the third-party assets it includes.
