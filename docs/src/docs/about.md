# About

ptrn is a design system for engineering teams that build UI with AI assistants, with the U.S. Web Design System as its design language.

## Why I built it

Engineering teams write UI with AI assistants now, and most design systems weren't made for that. Ask an assistant for a sign-in form and it will invent a prop, hardcode a hex value, or reach for a raw `<button>` when the system has a `Button`. The docs were written for people, so the assistant guesses, and every guess is a small fork of the design system that someone has to catch in review.

I wanted a design system an assistant looks up instead of guessing at. ptrn's [MCP server](/ai-readiness) gives Claude, Cursor or any assistant that speaks the protocol the whole catalog: every component's props and allowed values, the icons, the tokens in every theme, and the rules for using them. Its `validate_code` tool checks what the assistant wrote and tells it how to fix each mistake before the code reaches a pull request. Connecting it takes one command, with no API key and no cost, because nothing on the server calls a model.

<!-- figure:guess -->

The catalog comes from the code itself. At build time, ptrn reads each component's TypeScript props and the JSDoc comments written on them, and turns them into the metadata behind this site, the MCP server, [llms.txt](/llms.txt) and the catalog that ships in `@ptrn/react`. `@ptrn/web` does the same for its elements, shipping a `custom-elements.json` generated from the JSDoc on each one. Change a prop's comment and every one of them changes with it, so they can't disagree. If this page says a prop exists, the assistant gets the same answer.

<!-- figure:source -->

The goal is that a team can install ptrn, connect their assistant, and get on-system UI from the first prompt.

## How I run it

ptrn has one maintainer and a team of AI agents. I set the architecture, the standards and the priorities; agents do much of the implementation; I review and decide what ships. It's the same job I did leading a design system team, with agents in some of the seats, and running it well is the skill ptrn is here to show.

The architecture is what makes that safe. Components are described once, in their code and its comments, and tokens once, in design token files. Everything else is generated from those: the docs, the token CSS and types, the MCP catalog and llms.txt. An agent can't document a prop that doesn't exist, because the docs and the code come from the same place.

Standards come before code. Every component has a written behavior spec, and every change goes through a pull request with lint, type checks, unit tests, browser tests in every theme, visual regression screenshots and accessibility checks. Agents meet the same bar a person would, and every pull request comes to me for review.

<!-- figure:checks -->

I also use agents to explore work in parallel. For the docs site redesign I briefed five agents as designers with different points of view (a minimalist, a federal USWDS veteran, an editorial typographer, a motion designer and an accessibility specialist), had second reviewers push two of those passes further, and had a final pass combine the strongest ideas. I chose what shipped.

## Where it started

ptrn grew out of [BSPK](https://bspk.iambrian.com), the design system whose engineering team I led at Anywhere Real Estate. Little of BSPK's look survived the switch to the U.S. Web Design System, but one idea did: BSPK built its docs site from the JSDoc in its own code. ptrn keeps that idea and takes it further, so the same comments now feed the MCP server and everything an AI assistant reads.

<details>
<summary>More about BSPK</summary>

BSPK (the Bespoke Design System) was the shared UI for Anywhere's brands: a React library, an Angular port, tokens with nine brand themes, and an icon set. It was the first and last open source project at Anywhere. I pushed hard to get it released, and Anywhere published it under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). After Compass acquired Anywhere in January 2026, BSPK was deprecated, and its [repositories](https://github.com/orgs/Anywhererealestate/repositories?q=bspk) and `@bspk/*` npm packages are no longer updated.

BSPK was built by:

- **Brian Reed**, who created its engineering side and built its engineering team. [LinkedIn](https://www.linkedin.com/in/iambriansreed/) · [GitHub](https://github.com/iambriansreed)
- **Jessica McIntosh**, senior software engineer. [LinkedIn](https://www.linkedin.com/in/jessica-mcintosh-hello/) · [GitHub](https://github.com/Jessica-McIntosh)
- **Emile Fleming**, senior software engineer. [LinkedIn](https://www.linkedin.com/in/emilef/) · [GitHub](https://github.com/emilefleming)
- **Simon Thai**, staff product designer. [LinkedIn](https://www.linkedin.com/in/simon-thai/)
- **Kate Yip**, product designer. [LinkedIn](https://www.linkedin.com/in/kateyip/)

ptrn kept some of the React components and rebuilt the rest. The brand themes, tokens and icons are gone, replaced by the U.S. Web Design System's. ptrn is not affiliated with, endorsed by, or supported by Anywhere Real Estate or Compass.

</details>

## What's in it today

- 88 React components, and Web Components built with Lit to match, so ptrn works outside React
- The [U.S. Web Design System](https://designsystem.digital.gov/) tokens and icons, so the design language comes from a public source instead of one company's brand guide
- Seven color themes, each with a dark version
- An [MCP server](/ai-readiness), on npm and hosted, that lets coding assistants look up components and check their code
- A [Figma plugin](/figma-plugin) that exports tokens
- This docs site, built entirely from ptrn itself

## Contributors

- **Brian Reed** created ptrn, leads it and reviews every change. [LinkedIn](https://www.linkedin.com/in/iambriansreed/) · [GitHub](https://github.com/iambriansreed)

ptrn is open to contributors. Designers and engineers are both welcome, and so are pull requests written with your own AI assistant: they go through the same checks and the same review. Start with [Contributing](/contributing), or pick up an [open issue](https://github.com/iambriansreed/ptrn/issues).
