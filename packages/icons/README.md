# Pattern Icons

`@ptrn/icons` contains the icon set of the Pattern Design System: the 245 icons of the [U.S. Web Design System](https://designsystem.digital.gov/components/icon/) (USWDS), version 3.14.0.

## Installation

```bash
npm install @ptrn/icons
```

## Usage

Icons should be imported directly:

```tsx
import { SvgWork } from '@ptrn/icons/Work';
```

Each icon is a React component named after its USWDS file (`navigate_next.svg` is `SvgNavigateNext` in `@ptrn/icons/NavigateNext`) and an SVG file (`@ptrn/icons/NavigateNext.svg`). The icons take the text color (`fill="currentColor"`) and default to 24 pixels wide.

`@ptrn/icons/meta` lists every icon with its title and search terms.

## Updating the icons

The SVGs in `assets/uswds` are copied from `dist/img/usa-icons` in the [`@uswds/uswds`](https://www.npmjs.com/package/@uswds/uswds) npm package. To update them, download a newer release of that package, replace the files in `assets/uswds`, add search terms for any new icon to `icon-aliases.json`, and run `npm run build`.

## License

The icons come from USWDS, whose license ships with this package as `LICENSE-USWDS.md`. The changes made by the General Services Administration are in the public domain (CC0 1.0). Most of the icons are based on Google's Material Icons, which remain under the Apache License 2.0; a copy ships as `LICENSE-APACHE-2.0.txt`. The code of the package is under the MIT License.
