# Building UI with ptrn

Follow this when generating UI. Look components up with `search_components` and `get_component` instead of guessing, and run `validate_code` on the result.

## Setup

- Install `@ptrn/react`, `@ptrn/icons` and `@ptrn/styles`. The app imports from all three.
- Render `<UIProvider>` once at the root of the app. It holds theme, responsive state and aria live messages, and components read from it.
- `UIProvider` also loads the styles: the `default` theme and its dark version at once and each other theme the first time the app switches to it. To load them yourself, pass `styles={false}` and import `@ptrn/styles/tokens.css` and one theme from `@ptrn/styles/themes/` directly.
- Put `data-ptrn` on the page's `<body>` (`<body data-ptrn>` in `index.html`). The base styles give the page ptrn's font, background, text color and link styles only there.
- Import `@ptrn/styles/fonts.css` once in the app's entry so the bundler ships the fonts.

## Imports

- One component per path: `import { Button } from '@ptrn/react/Button';`. Never import from the package root.
- Icons are one per path and exported with an `Svg` prefix: `import { SvgPerson } from '@ptrn/icons/Person';`. Find them with `search_icons`, and never invent an icon name.

## Use components, not raw HTML

- Reach for a ptrn component before writing an element: `Button` not `<button>`, `Input` or `InputField` not `<input>`, `Txt` for text, `Link` not `<a>`, `Divider` not `<hr>`, `Table` not `<table>`.
- Prefer the `*Field` variant (`InputField`, `SelectField`) when a control needs a label, description or error message.
- Lay out with `Flex` and `Grid` rather than hand-written flexbox or grid CSS.
- Only pass props the component documents, or HTML attributes of the element it passes them on to (`type="submit"` on `Button`, `target` on `Link`); `validate_code` knows which. Union props (`variant`, `size`) accept only their listed values.

## Tokens, not hardcoded values

- Colors, spacing, radii, shadows and type sizes come from the USWDS CSS variables: `var(--usa-spacing-2)`, not `16px`; a `--theme-color-*` variable, not `#fff`. Look them up with `get_tokens`.
- Theme tokens change with the USWDS theme (`data-uswds-theme`: `default`, `project-theme`, the color themes `forest`, `lagoon`, `plum`, `berry` and `clay`, and a `-dark` version of each), so using them keeps every theme working. A hardcoded color breaks it.
- A color family has no bare name: its base step is `-medium` (`--theme-color-primary-medium`, USWDS's `primary`), with `-light`, `-dark` and the others around it.
- Stack the app's own layers between ptrn's: `get_tokens` kind `z-index` lists them, so a sticky header takes `var(--z-index-navbar)`, above the page and below menus and dialogs.
- Prefer a component prop over custom CSS. When custom CSS is unavoidable, use tokens in it, and run `validate_code` on the stylesheet with `language: "css"`.

## Accessibility

- Give icon-only buttons a `label` (with `iconOnly`) so they get an accessible name.
- Give form controls a visible label or an `aria-label`.
- Do not remove focus outlines.
