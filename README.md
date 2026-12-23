![ptrn](docs/assets/ptrn-banner.svg)

[![@ptrn/react](https://img.shields.io/npm/v/@ptrn/react?label=%40ptrn%2Freact)](https://www.npmjs.com/package/@ptrn/react) [![@ptrn/web](https://img.shields.io/npm/v/@ptrn/web?label=%40ptrn%2Fweb)](https://www.npmjs.com/package/@ptrn/web) [![@ptrn/mcp](https://img.shields.io/npm/v/@ptrn/mcp?label=%40ptrn%2Fmcp)](https://www.npmjs.com/package/@ptrn/mcp) [![License: MIT](https://img.shields.io/npm/l/@ptrn/react)](LICENSE) [![Types: TypeScript](https://img.shields.io/npm/types/@ptrn/react)](https://www.npmjs.com/package/@ptrn/react)

[![CI](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml/badge.svg?branch=main)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain) [![unit tests](https://img.shields.io/github/check-runs/iambriansreed/ptrn/main?nameFilter=CI%20/%20Unit%20tests&label=unit%20tests)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain) [![lint and types](https://img.shields.io/github/check-runs/iambriansreed/ptrn/main?nameFilter=CI%20/%20Lint%20and%20typecheck&label=lint%20and%20types)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain) [![a11y](https://img.shields.io/github/check-runs/iambriansreed/ptrn/main?nameFilter=CI%20/%20Accessibility%20matrix%20%28default%29&label=a11y)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain) [![web components](https://img.shields.io/github/check-runs/iambriansreed/ptrn/main?nameFilter=CI%20/%20Web%20Components%20%28Playwright%29&label=web%20components)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain) [![docs site](https://img.shields.io/github/check-runs/iambriansreed/ptrn/main?nameFilter=CI%20/%20Docs%20site%20%28Playwright%29&label=docs%20site)](https://github.com/iambriansreed/ptrn/actions/workflows/main.yml?query=branch%3Amain)

[![Docs](https://img.shields.io/website?url=https%3A%2F%2Fptrn.iambrian.com&label=docs)](https://ptrn.iambrian.com) [![Hosted MCP](https://img.shields.io/website?url=https%3A%2F%2Fmcp.ptrn.iambrian.com%2Fhealth&label=hosted%20MCP)](https://ptrn.iambrian.com/ai-readiness) [![USWDS parity](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fiambriansreed%2Fptrn%2Fmain%2Fuswds-parity%2Freport.json&query=%24.summary&label=USWDS)](uswds-parity)

**ptrn is a design system built on the U.S. Web Design System, made so the AI coding tools your team already uses build with it correctly.** It ships React components, framework-free Web Components, icons, design tokens with seven themes in light and dark, and an MCP server that hands your assistant the real component API and checks the code it writes.

[Docs](https://ptrn.iambrian.com) · [Components](https://ptrn.iambrian.com/components) · [AI and the MCP server](https://ptrn.iambrian.com/ai-readiness) · [Contributing](CONTRIBUTING.md)

## Use it with your AI tools

Connect the MCP server to Claude Code, Cursor, or any client that speaks the Model Context Protocol:

```bash
claude mcp add ptrn -- npx -y @ptrn/mcp                                  # runs locally
claude mcp add --transport http ptrn https://mcp.ptrn.iambrian.com/mcp   # or the hosted one, nothing to install
```

Then ask for what you want: "Build a sign-in form with an email field, a password field and a primary submit button." The assistant looks up the components, props, icons and tokens it needs, writes the code, and runs `validate_code` on it. The validator catches:

- imports that don't exist in `@ptrn/react` or `@ptrn/icons`
- props a component doesn't have, values outside a prop's allowed set, and missing required props
- design tokens that don't exist, with the closest real token as the fix
- hardcoded colors and pixel spacing that has a token
- native elements that have a ptrn component, like `<button>` where `Button` belongs

No language model runs inside the server. Your assistant writes the code; ptrn gives it the source of truth and checks the result. See the [`@ptrn/mcp` README](packages/mcp) for every tool.

## Install

```bash
npm install @ptrn/react @ptrn/icons @ptrn/styles   # React 18.3 or 19
npm install @ptrn/web @ptrn/styles                 # Web Components, no React needed
```

```tsx
import '@ptrn/styles/fonts.css';
import { Button } from '@ptrn/react/Button';
import { UIProvider } from '@ptrn/react/UIProvider';

export function App() {
    return (
        <UIProvider>
            <Button label="Save" variant="primary" />
        </UIProvider>
    );
}
```

`UIProvider` loads the tokens, themes and base styles. Put `data-ptrn` on `<body>` so text outside components gets ptrn's font and colors. The [React README](packages/react) has the details.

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

## Theme

The styles use the U.S. Web Design System design tokens, exported from its Design Kit in Figma. There are seven themes: `default` and `project-theme` from the kit, and five color themes ptrn derives from `default` (`forest`, `lagoon`, `plum`, `berry` and `clay`), each with its own palette and corner shape. Every theme also has a dark version, named with `-dark` (`default-dark`, `forest-dark` and so on). Load the tokens, then one theme:

```css
@import '@ptrn/styles/tokens.css';
@import '@ptrn/styles/themes/default.css';
```

Or, in React, wrap the app in `UIProvider`, which loads the tokens and themes and picks one with `data-uswds-theme` on `<html>`.

## Developing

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

## USWDS parity

The badge above shows the U.S. Web Design System release ptrn is synced to and how many of its changes are still open. The [parity report](uswds-parity) lists every change, what ptrn does about it, and why. A weekly job checks for new releases.

## Contributing

Contributions are welcome, from a typo fix to a new component. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then pick up a [good first issue](https://github.com/iambriansreed/ptrn/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) or open one to talk through an idea. Every pull request runs the same checks as the badges above: unit tests, lint and types, accessibility across every theme, visual regression, and the docs and Web Components suites.

ptrn is built and maintained by [Brian Reed](https://ptrn.iambrian.com/about).

## Attribution

ptrn is released under the [MIT License](LICENSE). See [NOTICE.md](NOTICE.md) for where this code came from and for the licenses of the third-party assets it includes.
