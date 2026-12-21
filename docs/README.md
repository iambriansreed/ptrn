# ptrn Demo Site

Demonstration application for the ptrn design system built with React and Vite. The app is itself built with ptrn components and provides an example of the components and documentation of their interfaces.

The packages this app relies on live in the same monorepo:

- [`@ptrn/react`](../packages/react): The React component library.
- [`@ptrn/icons`](../packages/icons): The icon set.
- [`@ptrn/styles`](../packages/styles): The U.S. Web Design System design tokens and themes.
- [`@ptrn/web`](../packages/web): The Web Components, shown on the Web Component tab of each component page.

## Development

### Local Setup

To run the app locally:

1. Ensure you have `node` installed by running `node -v`.
2. Run `npm ci` from the monorepo root.
3. Run `npm run build` from the root once: the site imports `@ptrn/icons` and `@ptrn/web` from their build output.
4. Run `npm run dev` to start the site at http://localhost:8055.

If you serve the dev server through a local secure proxy (for example `https://ptrn.local`), set `VITE_DEV_HOST=ptrn.local` in `docs/.env.local` so hot reloading connects through that origin.

Because this is an npm workspace, `@ptrn/react`, `@ptrn/icons`, and `@ptrn/styles` are linked from `packages/` automatically. Changes to them show up in the demo app directly.

### Building

To build the application, run `npm run build:docs` from the root. The application will be built to the `./dist` folder; `npm run preview` serves it, and `npm test` runs the Playwright suites against it (see `playwright.config.ts`).

### Demo avatars and people

Every person in the demos, examples and tests is one of the 18 people below, and always with their own avatar, so the same name never shows two faces. Use Maya Patel (`avatar-01.png`) when a demo needs one person, and the table order when it needs several.

The `assets/avatar-01.png` to `avatar-18.png` images are the [Open Peeps](https://www.openpeeps.com) illustrations by Pablo Stanley, drawn through [DiceBear](https://www.dicebear.com/styles/open-peeps/) and released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), so they need no attribution. Each one was chosen part by part rather than at random, so the set covers a range of ages, skin tones, hair and head coverings. To make one again, fill its row into this address:

```
https://api.dicebear.com/9.x/open-peeps/png?size=256&head=longCurly&face=smileBig&skinColor=d08b5b&headContrastColor=2c1b18&facialHairProbability=0&accessoriesProbability=0&maskProbability=0&clothingColor=8fa7df&backgroundColor=ffdfbf
```

For a row with a beard or glasses, set `facialHair` or `accessories` to the value and its probability to 100.

| Avatar | Name           | head          | face            | skinColor | headContrastColor | facialHair   | accessories | clothingColor | backgroundColor |
| ------ | -------------- | ------------- | --------------- | --------- | ----------------- | ------------ | ----------- | ------------- | --------------- |
| 01     | Maya Patel     | `longCurly`   | `smileBig`      | `d08b5b`  | `2c1b18`          |              |             | `8fa7df`      | `ffdfbf`        |
| 02     | Marcus Bell    | `short2`      | `calm`          | `694d3d`  | `2c1b18`          | `goatee1`    |             | `ffcf77`      | `b6e3f4`        |
| 03     | Sofia Martinez | `bun`         | `cute`          | `edb98a`  | `4a312c`          |              | `glasses`   | `e78276`      | `d1d4f9`        |
| 04     | Daniel Okafor  | `flatTop`     | `smile`         | `ae5d29`  | `2c1b18`          |              |             | `78e185`      | `ffd5dc`        |
| 05     | Elena Rossi    | `grayBun`     | `old`           | `ffdbb4`  | `e8e1e1`          |              | `glasses3`  | `9ddadb`      | `c0aede`        |
| 06     | Kwame Mensah   | `afro`        | `explaining`    | `694d3d`  | `2c1b18`          | `full`       |             | `e279c7`      | `ffdfbf`        |
| 07     | Aiko Tanaka    | `bangs`       | `smileTeethGap` | `ffdbb4`  | `2c1b18`          |              |             | `fdea6b`      | `b6e3f4`        |
| 08     | Omar Haddad    | `short4`      | `serious`       | `d08b5b`  | `2c1b18`          | `full2`      |             | `8fa7df`      | `ffd5dc`        |
| 09     | Fatima Rahman  | `hijab`       | `lovingGrin1`   | `edb98a`  | `8fa7df`          |              |             | `78e185`      | `d1d4f9`        |
| 10     | Liam Murphy    | `pomp`        | `cheeky`        | `ffdbb4`  | `c93305`          |              |             | `9ddadb`      | `ffdfbf`        |
| 11     | Amara Johnson  | `bantuKnots`  | `smile`         | `ae5d29`  | `2c1b18`          |              | `glasses2`  | `e78276`      | `c0aede`        |
| 12     | Lucas Moreau   | `hatBeanie`   | `calm`          | `edb98a`  | `e78276`          | `moustache2` |             | `fdea6b`      | `b6e3f4`        |
| 13     | Priya Sharma   | `long`        | `smileBig`      | `d08b5b`  | `2c1b18`          |              |             | `e279c7`      | `ffd5dc`        |
| 14     | Thomas Wright  | `noHair2`     | `old`           | `ffdbb4`  | `e8e1e1`          | `full3`      |             | `8fa7df`      | `d1d4f9`        |
| 15     | Imani Brooks   | `dreads1`     | `driven`        | `ae5d29`  | `4a312c`          |              |             | `ffcf77`      | `c0aede`        |
| 16     | Hannah Fischer | `mediumBangs` | `cute`          | `ffdbb4`  | `d6b370`          |              |             | `78e185`      | `ffdfbf`        |
| 17     | Harpreet Singh | `turban`      | `calm`          | `d08b5b`  | `8fa7df`          | `full`       |             | `9ddadb`      | `b6e3f4`        |
| 18     | Mina Lee       | `short3`      | `smile`         | `ffdbb4`  | `2c1b18`          |              | `glasses4`  | `e78276`      | `d1d4f9`        |

### Contributing

See the [Contributing Guide](../CONTRIBUTING.md).
