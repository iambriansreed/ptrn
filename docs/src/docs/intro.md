# Getting Started

This website is built entirely with the components, icons, styles, and utilities from the Pattern Design System. We use our own work to build it, a practice known as [eating your own dog food](https://en.wikipedia.org/wiki/Eating_your_own_dog_food). The site is updated as new features, components, and designs are added to Pattern.

You can find the source for every package in this monorepo at [https://github.com/iambriansreed/ptrn](https://github.com/iambriansreed/ptrn).

Want to help build the Pattern Design System? Start with [Contributing](/contributing). Have feedback about this website or any of our packages? Open an issue on the [GitHub issue tracker](https://github.com/iambriansreed/ptrn/issues).

## Install

ptrn comes in two flavors that share one set of design tokens and themes. Install the one that fits your app.

For React:

```bash
npm install @ptrn/react @ptrn/icons @ptrn/styles react react-dom
```

For Web Components, which work in any framework or none:

```bash
npm install @ptrn/web @ptrn/styles
```

What each package holds:

- `@ptrn/react` provides the React components, hooks and utilities. Explore them on the <a data-testid="components-link" href="/components">components page</a>.
- `@ptrn/web` provides the same components as custom elements (`<ptrn-button>`, `<ptrn-accordion>` and so on), built with Lit.
- `@ptrn/icons` provides the icons, one import path per icon. Browse them on the <a data-testid="icons-link" href="/icons">icons page</a>.
- `@ptrn/styles` holds the U.S. Web Design System design tokens and themes, exported from its Design Kit in Figma, the shared reset and the fonts. You can browse the stylesheets on the <a data-testid="styles-link" href="/styles">styles page</a>.

A React app imports from `@ptrn/react`, `@ptrn/icons` and `@ptrn/styles`, so install all three directly rather than relying on hoisting.

## Set up React

Import the fonts once in your app's entry, and wrap the app in `UIProvider`, which holds the theme, responsive state and live announcements components read and loads the <a href="/styles#style-providers">styles</a>:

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

Then put `data-ptrn` on the page's `<body>`. The base styles give the page the ptrn font, background, text color and link styles only there:

```html
<body data-ptrn>
    <div id="root"></div>
</body>
```

<details>
<summary>Why <code>data-ptrn</code>?</summary>

The base styles do more than set a font. On a <code>body</code> with <code>data-ptrn</code> they make the page ptrn's:

- `html` and `body` fill the window (`height: 100%`), the page scrolls inside them with a stable scrollbar gutter, and scrolling is smooth.
- The page gets ptrn's font, background and text color.
- Every plain link (`<a>` without `data-ptrn` or `data-no-link`) is styled as a ptrn link.

That suits an app built on ptrn, but it would restyle a page that only adds a few ptrn components to an existing site, such as a CMS page or an older app. So it is opt-in: without the attribute, ptrn styles its components and leaves the rest of the page alone.

</details>

## Set up Web Components

Each element carries its own styles in its shadow root, so the page only needs the fonts, the design tokens and a theme. Import them once in your app's entry, then import each component you use. Importing a component registers its elements:

```ts
import '@ptrn/styles/fonts.css';
import '@ptrn/styles/tokens.css';
import '@ptrn/styles/themes/default.css';
import '@ptrn/web/Button';
```

Then use the elements in your markup, from plain HTML or any framework:

```html
<ptrn-button label="Save" variant="primary"></ptrn-button>
```

Import `@ptrn/web` instead of single components to register every element at once. Loading a component twice is safe.

### Without a bundler

Link the stylesheets and load the prebuilt script from a CDN. `fonts.google.css` loads the same fonts from Google Fonts, since the bundled `fonts.css` needs a bundler to ship the font files:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ptrn/styles/fonts.google.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ptrn/styles/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ptrn/styles/themes/default.css" />
<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web/dist/cdn/ptrn-web.min.js"></script>

<ptrn-button label="Save" variant="primary"></ptrn-button>
```

### Themes and the page

To switch themes, load each theme's stylesheet (the `default` theme last) and set `data-uswds-theme` on `<html>`, for example `<html data-uswds-theme="forest-dark">`. With React, `UIProvider` does this for you.

The elements style only themselves. Your page keeps its own font and colors, which can come from the same tokens, such as `var(--usa-font-family-body)` and `var(--theme-page-background-color)`. See the <a href="/styles">styles page</a> for every stylesheet.
