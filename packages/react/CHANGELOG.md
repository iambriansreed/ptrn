# @ptrn/react

## 0.2.0

### Minor Changes

- 0f258a0: InputPhone and InputPhoneField: `showFlags`, a boolean, replaces `renderFlag`. Rename `renderFlag={false}` to `showFlags={false}`. A function that draws your own flags is no longer supported; the built-in Flag is always used.

### Patch Changes

- 0f258a0: Reword the `autoComplete` prop's description to match the docs' new reference links.
- 0f258a0: Describe what callbacks such as `onChange` and `formatNumber` are called with and return.
- 1350135: Fix bugs found by rebuilding the demo app on 0.1.0:

    - Table: the `date` sorter sorts date strings (they all compared as equal in React), and a click on another column replaces the sort instead of adding a hidden tie-breaker, so only one header carries `aria-sort`.
    - InputPhone: the React flag sprite (about 91 KB gzipped) loads only when a flag is shown. The country list is sorted by name, opens on the chosen country, takes type-ahead, and the button is named "Country code, United States +1". The list renders only the countries in view (each with `aria-setsize` and `aria-posinset`), so it opens several times faster.
    - TimePicker: the value is documented as 24-hour `HH:mm`; pasted and dictated text, and keyboards that send no key names, now set the time; and the React hidden input no longer warns about switching from uncontrolled to controlled when the field starts empty.
    - Modal: with a destructive call to action, focus opens on Cancel (or on the modal without one), so Enter cannot confirm it by accident. Dialog passes over any control marked `data-dialog-no-initial-focus`.
    - SwitchOption, CheckboxOption, RadioOption, RadioGroup and CheckboxGroup: the label alone names the control and the description is linked with `aria-describedby`.
    - Keyboard handling matches `event.key`, so Enter on the number pad and keyboards that report other codes work in Calendar, Carousel, DatePicker and TimePicker.
    - Input and InputPhone: the Clear button is no longer a Tab stop. Input's `type` takes `email`, `tel`, `url` and `search`.
    - Field: a control in a bare Field is linked to its helper text and error; the wrapper is no longer an unnamed group; a control in a Fieldset (DateMemorable) is named by the legend.
    - FileUpload: cancelling removes the entry and passes its id; entries dropped from `files` disappear.
    - NavigationInPage: keeps hash routes (`#/…`) in the address, sticks below a sticky header (`scrollOffset`), and takes `headingLevel` as a number like the other components (`titleLevel` still works).
    - TabGroup and BottomNavigation: tabs point at their panels, an unselected icon stays when there is no selected one, and a badge count is read apart from the label with an optional `badgeLabel`.
    - BottomNavigation: with an `href` on every option it is a navigation landmark of links with `aria-current="page"`. On a phone the badge sits on the icon. A page Fab at the bottom sits above a fixed bar.
    - Textarea no longer hard-wraps the submitted text.
    - NavigationTop: the search field clears after a search, and a basic bar that cannot fit on one row moves its navigation to a row of its own instead of wrapping an item.
    - CharacterCount documents how to mark a custom control invalid.
    - Chip passes button attributes such as `aria-label` through; ChipGroup takes `aria-label` and becomes a named group.
    - OTPInput: the first cell offers one-time-code autofill, a code inserted at once fills every cell, and React takes a `value` so the app can clear it.
    - InputNumber's buttons step on a plain click (assistive technology, voice control).
    - ListItem keeps `tabIndex={0}`; Scrim's `onClick` is optional and `blocking` makes what it covers inert; `name` is optional on Select and Search.
    - Carousel follows native scrolling (trackpad, touch, Tab into a later slide) and keeps its side effects out of the state updater.
    - Menu no longer passes `width` to the DOM and says it is only the panel.
    - Calendar takes a `label` that names its grid. DatePickerRange takes `label`, `errorMessage` and `invalid`.
    - InlineAlert, BannerAlert and SiteAlert accept `info` as well as `informational`. Badge and BadgeDot take the `success` and `error` status colors.
    - Usage examples for Calendar, CheckboxGroupField, Portal, Radio, RadioGroupField, RadioOption, Scrim, SwitchOption, ToggleOption, Truncated and UIProvider.
    - MCP `validate_code` no longer flags plain HTML inside `Prose`.

- 58ce949: InputPhone: the country list's rows have the same inset on both sides, so the calling codes stay clear of an overlay scrollbar (macOS), and the flags in the list and the country button are centered on the text instead of sitting a few pixels high.
- 984483e: InputPhone: the open country list shows the chosen country. It stopped about two rows short of one far down the list, such as the United States.
- 0f258a0: One focus ring at a time. InputPhone rings the whole field, as Input does. A checkbox, radio or switch option is ringed by its row alone, and a button inside a field (clear, calendar, show password, the time picker's clock) by itself alone.

## 0.1.0

### Minor Changes

- 3699bbe: First public release. The React components of the Pattern Design System, the reference implementation: each Stable component has a behavior and accessibility spec, tests with jest-axe, and visual baselines in the `default`, `default-dark`, `project-theme` and `project-theme-dark` themes. `StylesProvider` loads every theme, the color themes `forest`, `lagoon`, `plum`, `berry` and `clay` included, and `UIProvider` switches between them. Ships `DESIGN.md` and `catalog.json` (every component, icon and token, the data the MCP server serves) for coding agents.

### Patch Changes

- Updated dependencies [3699bbe]
- Updated dependencies [3699bbe]
    - @ptrn/icons@0.1.0
    - @ptrn/styles@0.1.0
