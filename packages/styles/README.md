# @ptrn/styles

The ptrn design tokens and the reset that `@ptrn/react` and `@ptrn/web` share.

The tokens come from the U.S. Web Design System Design Kit in Figma. The source of truth in this package is `tokens/`,
a set of token files in the [standard design token format](https://www.designtokens.org/) that the Figma plugin
exports; everything else here is built from them.

| File                            | What it is                                                                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tokens/`                       | The token source: `manifest.json` plus one token file per collection, or per mode of a multi-mode collection. `uswds.json` records the cross-check with U.S. Web Design System Core.             |
| `tokens.css`                    | Built. Every token except the theme: the U.S. Web Design System primitives, the font collections and their modes.                                                                                |
| `themes/default.css`            | Built. The `default` theme from the U.S. Web Design System, complete.                                                                                                                            |
| `themes/project-theme.css`      | Built. The `project-theme` theme from the U.S. Web Design System, complete.                                                                                                                      |
| `themes/project-theme-dark.css` | Built. The `project-theme-dark` theme, derived from `project-theme` (see below).                                                                                                                 |
| `themes/<color>.css`            | Built. The color themes `forest`, `lagoon`, `plum`, `berry` and `clay`, derived from `default` (see below).                                                                                      |
| `themes/<theme>-dark.css`       | Built. The dark version of every light theme, `default-dark` included (see below).                                                                                                               |
| `tokens.js`, `tokens.d.ts`      | Built. Every token with its custom property name, Figma name, type, value and mode values, typed, for tooling and the docs.                                                                      |
| `fonts.css`                     | Hand-written. Loads Public Sans, Merriweather and Roboto Mono from this package's `@fontsource` dependencies, every weight, italic and subset, so the fonts ship with your app. Needs a bundler. |
| `fonts.latin.css`               | Hand-written. The same families from `@fontsource`, Latin only, in the weights the components and prose use. Needs a bundler.                                                                    |
| `fonts.google.css`              | Hand-written. The same families from Google Fonts, for a page without a bundler.                                                                                                                 |
| `reset.css`                     | Hand-written. `@ptrn/react` loads it for the page, and each `@ptrn/web` element includes it in its shadow root.                                                                                  |
| `prose.css`                     | Hand-written. U.S. Web Design System prose styles (`usa-prose`) for long-form content: the elements directly inside a `data-prose` element. Opt in; nothing loads it for you.                    |

## Use it

Load one font stylesheet and `tokens.css`, then one theme file. The fonts must go through your bundler, from a
stylesheet or JavaScript import in your app; `@ptrn/react` does not inject them, because a runtime-injected `<style>`
cannot resolve the `@fontsource` imports. Without a bundler, link `fonts.google.css` instead.

```css
@import '@ptrn/styles/fonts.css';
@import '@ptrn/styles/tokens.css';
@import '@ptrn/styles/themes/default.css';
```

Pick one of the three font stylesheets:

- `fonts.css` loads every weight and italic of the three families in every subset `@fontsource` has (Latin Extended,
  Vietnamese, and Cyrillic and Greek where the family has them). A Vite build copies 356 font files, about 2.4 MB of
  woff2 plus a woff fallback for each. Pick it when you cannot say which languages or weights your pages need.
- `fonts.latin.css` loads what the components and prose use, in the Latin subset only: Public Sans 400, 500, 600 and 700
  plus 400 italic, Merriweather 400 and 700, and Roboto Mono 400 and 700. A Vite build copies 18 font files, 193 KB of
  woff2 plus a woff fallback for each. Pick it for text in English or another Western European language that keeps to
  those weights; another weight, such as the 300 of `--theme-font-weight-light` in the default theme, falls back to the
  nearest one loaded.
- `fonts.google.css` loads the same families and weights as `fonts.css` from Google Fonts when the page opens, so it
  needs no bundler but makes every page request fonts.googleapis.com. Pick it for a page without a bundler.

Whichever you pick, a browser downloads only the woff2 files of the faces and subsets a page renders; the rest only take
space in the build.

Each theme file sets `:root` and `[data-uswds-theme="<name>"]`, so the last one loaded is the page default. Load more
than one only to switch part of the page with the `data-uswds-theme` attribute. The header of `tokens.css` lists the
other mode attributes (`data-font-type-*`, `data-font-role-*`).

From Sass, load a file with the Node package importer (`--pkg-importer=node`, or `new NodePackageImporter()` from
JavaScript):

```scss
@use 'pkg:@ptrn/styles/reset';
```

From JavaScript or TypeScript, the token catalog:

```ts
import { tokens, collections } from '@ptrn/styles/tokens';

tokens['--usa-color-red-50'].value; // 'rgb(216 57 51)'
tokens['--theme-color-ink'].modes; // { 'project-theme-dark': 'var(--usa-color-gray-5)', ... }
```

Tools that read the standard design token format can load `@ptrn/styles/tokens/manifest.json` and the files it lists.

### Color names

Each color family's base step is `-medium`: `--theme-color-primary-medium` is the U.S. Web Design System's `primary`,
and there is no bare `--theme-color-primary`. The other steps sit around it, from `-lightest` to `-darkest`, plus
`-vivid` on primary, secondary and the accents.

## The token files

`tokens/manifest.json` records where the tokens came from (the Figma file and when it was exported) and lists every
collection: its name, slug, the `data-*` attribute that switches its mode, its modes and the default. A single-mode
collection is one file, `<collection>.tokens.json`; a multi-mode collection has one complete file per mode,
`<collection>/<mode>.tokens.json`. The theme collection (`USWDS Theme`) builds into `themes/` instead of blocks in
`tokens.css`.

Each file is a design token document whose top-level group is the collection slug, so a reference is unambiguous across
collections: `{color.usa.color.red.50}`. Every token carries `$extensions.ptrn.css`, its custom property name exactly
as the stylesheets declare it, and `$extensions.ptrn.figma`, its name in Figma. Colors are `srgb` objects with a hex
fallback, sizes are `dimension` objects, and a few Figma string variables that no standard type fits (a size name, a
focus style) use `string`, which is ptrn's extension of the type list.

The token files keep the kit's values as Figma holds them, and the build turns them into CSS that works in a property.
A font weight is the kit's style name (`"bold"`, `"extra bold"`) in the token files and its number in the stylesheets
(`--theme-font-weight-bold: 700`), because `font-weight` does not take those names; a name the build does not know
stops it. A `string` that is a plain keyword is written without quotes (`--theme-global-focus-style: solid`), so it
works in a property such as `outline-style`; any other string keeps its quotes.

## Update the tokens

1. Build the Figma plugin: `npm run build --workspace ptrn-figma-plugin`.
2. In the U.S. Web Design System Design Kit file in the Figma desktop app, run **Plugins > Development > ptrn Export
   Tokens**. Paste the file's link (**Share > Copy link**) into **Link to this Figma file**, so the manifest records the
   file's key, then click **Download ZIP**.
3. Import it: `npm run tokens:import --workspace @ptrn/styles -- ~/Downloads/<file>.zip`. It replaces the token files
   in `tokens/` (keeping `uswds.json`), and removes any the export no longer has; the build in step 4 derives ptrn's
   own themes again. With a Figma personal access token in `FIGMA_TOKEN` (Figma: **Settings > Security > Personal
   access tokens**, with read access to file content), it also records the file's version and last-modified time from
   Figma's REST API, so the build can be traced to one version of the file. `--figma-file <link>` supplies the key when
   the export did not record it.
4. Run `npm run build --workspace @ptrn/styles`. It applies ptrn's corrections to the kit's values (below), derives
   ptrn's own themes, and rebuilds `tokens.css`, `themes/` and `tokens.js` from the token files, with the file, key and
   version in their headers; the automated checks fail if the built files and the token files disagree.

### Some kit values are corrected

A few values in the kit break a component, so the build sets ptrn's own over them after every import, without editing
the Figma file (`scripts/correct-tokens.ts`, run by `npm run build` through `--correct-tokens`, or alone with
`npm run tokens:correct`). Today that is the dark end of `project-theme`'s disabled ladder: the kit has transparent
white at 30, 20 and 10 percent, which disappears on the light page, so the build uses black at 70, 80 and 90 percent,
continuing the lighter tones. It runs before the themes below are derived, and the manifest lists each correction under
`source.corrected`. Each one names the value the export has; when the kit changes that token to anything else, the
build stops so the new value can be checked, and the correction updated or removed.

### The color themes are derived

The color themes `forest`, `lagoon`, `plum`, `berry` and `clay` are not in the export either. The kit's two themes are
both blue on gray, so the build derives five more from `default` (`scripts/derive-color-themes.ts`, run by `npm run
build` through `--derive-themes`, or alone with `npm run tokens:derive-colors`). Each moves the role ladders (primary,
secondary, accent-cool, accent-warm, base) and the focus ring to other U.S. Web Design System color families, keeping
every grade, so the contrast of `default` carries over, and sets a corner shape (`round`, `square` or the kit's) through
the `border-radius` tokens. The state colors stay. To add or change a theme, edit `COLOR_THEMES` in that script, add the
name to `COLOR_THEMES` in `@ptrn/react`, and import its stylesheets in `StylesProvider`. A theme removed from the script
loses its token files on the next build.

### The dark themes are derived

No dark theme is taken from the export. The Figma kit's dark mode only swaps ink and ink-reverse, which leaves every
surface light under white text, so the build derives a dark version of every light theme instead, after the color themes
(`scripts/derive-dark-theme.ts`, or alone with `npm run tokens:derive-dark`). A light theme added in Figma gets its
`-dark` version on the next build. Each color family's ladder is mirrored: lightest and darkest, lighter and darker,
light and dark trade places while medium and vivid stay, so filled controls keep their white text. The base ladder sits
one step above the grade 90 page in the light theme's own gray, disabled swaps black-transparent for white-transparent
(or mirrors a solid gray's grade), and component tokens that name white or black take ink-reverse or ink. The manifest
records both rules under `source.derived`. Edit the rules, not the files: the next build rewrites
`tokens/uswds-theme/<theme>.tokens.json` for every derived theme.

The ZIP also holds the stylesheets the plugin builds itself, so a consumer without this pipeline can still use the
export directly. An export from an older plugin version that only produced stylesheets can be imported with
`npm run tokens:import-css -- --from <folder with tokens.css and themes/>`.

## Cross-check with U.S. Web Design System Core

The kit is the source of truth, but its primitives are meant to match the code of the U.S. Web Design System.
`npm run tokens:check-uswds` downloads the `@uswds/uswds` release recorded in `tokens/uswds.json` and compares every
literal `usa.*` color, spacing and font-size token with the token sources of U.S. Web Design System Core. The record
lists the release, the shared tokens that agree, the kit's own tokens (the proto, serif and mono type scales, the radii)
and the known differences; today the kit's `red-cool` vivid grades differ from Core 3.14.0 by a point or two. The
command, and the weekly `USWDS cross-check` workflow, fail when the comparison no longer matches the record. Review
the change, then run `npm run tokens:check-uswds -- --write` to record it; `-- --uswds <version>` checks a newer
release.

See [`figma-plugin/README.md`](../../figma-plugin/README.md) for what the export contains.
