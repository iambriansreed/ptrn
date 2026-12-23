<!-- Written by `npm run uswds:parity -- --write`. Edit decisions.json instead. -->

# USWDS parity

ptrn is synced to the U.S. Web Design System (USWDS) **3.14.0**. The latest release is **3.14.0**, the same one.

## USWDS 3.14.0

Published 2026-08-18. [Release notes](https://github.com/uswds/uswds/releases/tag/v3.14.0).

This is the baseline. Its changes since 3.13.0 are checked too, so that being synced to it is shown rather than assumed.

| Category            | Covered | Outstanding | Out of scope |
| ------------------- | ------- | ----------- | ------------ |
| Components          | 15      | 1           | 0            |
| Tokens              | 0       | 0           | 0            |
| Icons               | 0       | 0           | 0            |
| Settings and markup | 4       | 6           | 0            |

### Outstanding

| USWDS change                                                                 | Category            | Where                      | ptrn                                                                                                                                                              |
| ---------------------------------------------------------------------------- | ------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Added a left-aligned expand/collapse icon option (breaking)                  | Settings and markup | Accordion                  | Accordion puts its icon on the right and has no option to move it. USWDS now defaults to the left.                                                                |
| Added a visible hint to the range slider                                     | Settings and markup | Slider                     | Slider shows no hint on how to use it.                                                                                                                            |
| Improved range slider border visibility                                      | Components          | Slider                     | Slider has a focus ring, but its track is base-lighter with no border and its knob border is 1px base-lighter.                                                    |
| Added `aria-current="date"` to today's date button                           | Settings and markup | DatePicker                 | Calendar, which DatePicker opens, does not mark today with aria-current.                                                                                          |
| Fixed modal content being read twice by screen readers                       | Settings and markup | Dialog, Modal              | Focus moves to the first control that is not Close or a destructive action. With no such control it lands on the dialog itself, where USWDS now focuses a button. |
| Added per-field hints to the memorable date component                        | Settings and markup | DateMemorable              | DateMemorable gives month, day and year the same aria-describedby, so a hint is repeated on each field.                                                           |
| Removed the drag instruction on mobile and coarse-pointer devices (breaking) | Settings and markup | FileUpload, FileUploadItem | With dragAndDrop on, FileUpload says "Drag and drop" on every device.                                                                                             |

### Covered

| USWDS change                                                                               | Category            | Where                                     | ptrn                                                                                                                    |
| ------------------------------------------------------------------------------------------ | ------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Breadcrumbs now wrap by default (breaking)                                                 | Components          | Breadcrumb                                | Breadcrumb already wraps onto new rows, in React and as a Web Component.                                                |
| Error border now uses the `error-dark` token                                               | Components          | FileUpload, FileUploadItem                | FileUpload shows errors through InlineAlert, which uses error-dark. It has no secondary-dark error border.              |
| Closing a modal now always restores screen reader access to the page                       | Components          | Dialog, Modal                             | Dialog and Modal never set aria-hidden on the page, so there is nothing to restore when one closes.                     |
| Deferred `aria-live` to prevent iOS VoiceOver from announcing character count on page load | Components          | CharacterCount                            | The CharacterCount live region starts empty and fills only after typing, so nothing is announced on load.               |
| Fixed the label selector so it correctly finds the associated label                        | Components          | CharacterCount                            | CharacterCount is given its control's id and never looks up a label.                                                    |
| Restricted `data-tag` to heading elements (breaking)                                       | Components          | Footer                                    | Footer takes a headingLevel from 2 to 6 and never builds a tag name from markup.                                        |
| Fixed toggle so it resolves `aria-controls` from the component's root node                 | Components          | BannerOfficial                            | BannerOfficial opens from its own state and does not look its panel up by id, so it works in a shadow root.             |
| Fixed the language selector Escape key handler                                             | Settings and markup | MenuLanguage                              | Escape closes MenuLanguage and returns focus to its button. Its tests cover this.                                       |
| Guarded the keymap against non-keyboard events from datalist selections                    | Settings and markup | uswds-core                                | React names a missing key Unidentified, and the Web Component input takes no datalist, so neither can fail this way.    |
| Restored the row header border in borderless tables                                        | Components          | Table                                     | Table has no borderless style, and every cell draws its own border.                                                     |
| Fixed `.usa-sr-only` table caption causing heading-row border collapse                     | Components          | Table                                     | Table lays out as a grid with borders on each cell, so its caption cannot affect the header row.                        |
| Added missing combobox style dependency to the time picker package                         | Components          | TimePicker                                | TimePicker carries its own styles and does not depend on ComboBox's.                                                    |
| Set `box-sizing: border-box` on the `%block-input-styles` mixin to prevent overflow        | Settings and markup | ComboBox, Input, Select, Slider, Textarea | ptrn's reset sets border-box on every element, and each Web Component includes it.                                      |
| Standardized the component's enhancement guard to use `data-enhanced`                      | Components          | NavigationInPage                          | NavigationInPage is rendered by its framework, not added to existing markup, so it needs no guard.                      |
| Fixed ink assignment referencing the wrong variable                                        | Settings and markup | uswds-core                                | ptrn's ink has its own token, --theme-color-ink, which a theme can set on its own. Its default is gray-90, as in USWDS. |
| Prose styles changed without a release note                                                | Components          | Prose                                     | Only the two table fixes above, repeated for prose tables. Prose has no borderless or hidden-caption table style.       |
| Search script changed without a release note                                               | Components          | Search                                    | A dependency was replaced by the same code written inline. Behavior is unchanged.                                       |
| usa-skipnav script changed without a release note                                          | Components          | usa-skipnav                               | A dependency was replaced by a browser option. Behavior is unchanged.                                                   |
| Tooltip script changed without a release note                                              | Components          | Tooltip                                   | A dependency was replaced and two counters rewritten. Behavior is unchanged.                                            |

## How this is made

The changes come from each release’s notes and from comparing the published `@uswds/uswds` packages. Tokens, icons, and added or removed components are compared with ptrn automatically. A style, markup or behavior change stays outstanding until someone reviews it and records the answer in [decisions.json](decisions.json). Out of scope always needs a named approver.
