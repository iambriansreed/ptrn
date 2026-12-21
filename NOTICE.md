# Notice

ptrn (Pattern Design System) is released under the [MIT License](LICENSE). It is built from the **Bespoke Design System** (BSPK), created by [Brian S. Reed](https://github.com/iambriansreed) while at Anywhere Real Estate and released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This file is the attribution that license requires, and the notice for the third-party assets the packages include.

BSPK: Copyright 2025-2026 Anywhere Real Estate, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The material has been changed as described below.

The original repositories were hosted at [github.com/Anywhererealestate](https://github.com/Anywhererealestate).

## Contributors

Other contributors at Anywhere Real Estate:

- [jessica-mcintosh](https://github.com/Jessica-McIntosh)
- [emilefleming](https://github.com/emilefleming)

## Why it is here

BSPK is **deprecated**. Following the merger of Anywhere Real Estate and Compass, it is no longer maintained, and its repositories and `@bspk/*` npm packages are not being updated.

This project keeps the work usable on its own terms. It is not affiliated with, endorsed by, or supported by Anywhere Real Estate or Compass.

ptrn is an independent implementation of the U.S. Web Design System (USWDS). It is not affiliated with, endorsed by, or supported by the General Services Administration (GSA), which maintains USWDS.

## What changed

- **Consolidated.** The separate repositories are now one npm workspace.
- **Renamed.** BSPK is now ptrn, and the packages are published as `@ptrn/*`.
- **One theme.** The nine real estate brand themes are removed. The remaining theme, formerly `anywhere`, became `nowhere`.
- **USWDS tokens.** The `nowhere` theme and its design tokens were then removed too. The styles now use the USWDS design tokens, exported from the USWDS Design Kit in Figma.
- **USWDS icons.** The original icon sets were replaced by the icons of the U.S. Web Design System (USWDS).
- **Country icons removed.** The `country` icon set (flags and currency symbols) was dropped. `InputPhone` draws its flags with the `Flag` component instead, or with the consumer's own `renderFlag`.
- **Third-party logos removed.** The `brand` icon set (payment networks, social platforms, app stores) was dropped.
- **De-branded.** Organization URLs, internal domains, issue trackers and contact addresses are removed.

## Provenance of the assets

- The icons are the icon set of the [U.S. Web Design System](https://designsystem.digital.gov/components/icon/), version 3.14.0, by the General Services Administration (GSA). GSA's changes are in the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Most of the icons are based on Google's Material Icons, which remain under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). The USWDS license ships with `@ptrn/icons` as `LICENSE-USWDS.md`, and a copy of the Apache License as `LICENSE-APACHE-2.0.txt`.
- The component library originates from BSPK. The original design tokens did too; they have been replaced by USWDS tokens.
- The `Flag` component embeds the flag sprite from [world-flags-sprite](https://github.com/lafeber/world-flags-sprite), Copyright (c) 2012 Martijn Lafeber, 2018 Francescu Garoby, released under the MIT License. The MIT License notice is included here as the license requires: permission is granted, free of charge, to use, copy, modify, merge, publish, distribute, sublicense, and/or sell the Software, provided this copyright notice and permission notice are included in all copies or substantial portions of it. The Software is provided "as is", without warranty of any kind.
