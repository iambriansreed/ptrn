# @ptrn/web

ptrn as Web Components: framework-free custom elements built with [Lit](https://lit.dev). No React needed.

## Elements

One line per component, in name order:

- `ptrn-accordion`, `ptrn-accordion-item`
- `ptrn-avatar`
- `ptrn-avatar-group`
- `ptrn-badge`
- `ptrn-badge-dot`
- `ptrn-banner-alert`
- `ptrn-banner-official`
- `ptrn-bottom-navigation`, `ptrn-bottom-navigation-item`
- `ptrn-breadcrumb`, `ptrn-breadcrumb-item`
- `ptrn-button`
- `ptrn-button-group`
- `ptrn-calendar`
- `ptrn-card`
- `ptrn-card-summary`
- `ptrn-carousel`
- `ptrn-checkbox`
- `ptrn-checkbox-group`, `ptrn-checkbox-group-item`
- `ptrn-checkbox-option`
- `ptrn-chip`
- `ptrn-chip-group`
- `ptrn-combo-box`
- `ptrn-date-picker`
- `ptrn-dialog`
- `ptrn-divider`
- `ptrn-empty-state`
- `ptrn-fab`
- `ptrn-file-upload`
- `ptrn-file-upload-item`
- `ptrn-footer`, `ptrn-footer-link`, `ptrn-footer-social`
- `ptrn-form`
- `ptrn-identifier`, `ptrn-identifier-agency`, `ptrn-identifier-link`
- `ptrn-inline-alert`
- `ptrn-input`
- `ptrn-input-number`
- `ptrn-input-phone`
- `ptrn-link`
- `ptrn-list`, `ptrn-list-entry`
- `ptrn-list-collection`, `ptrn-list-collection-item`
- `ptrn-list-item`
- `ptrn-menu`
- `ptrn-menu-button`, `ptrn-menu-button-item`
- `ptrn-menu-language`, `ptrn-menu-language-item`
- `ptrn-modal`
- `ptrn-navigation-in-page`, `ptrn-navigation-in-page-item`
- `ptrn-navigation-side`, `ptrn-navigation-side-item`
- `ptrn-navigation-top`, `ptrn-navigation-top-item`, `ptrn-navigation-top-link`
- `ptrn-otp-input`
- `ptrn-page-control`
- `ptrn-pagination`
- `ptrn-password`
- `ptrn-popover`
- `ptrn-process-list`, `ptrn-process-list-item`
- `ptrn-progress-bar`
- `ptrn-progress-circle`
- `ptrn-progression-stepper`, `ptrn-progression-stepper-item`
- `ptrn-prose`
- `ptrn-radio-group`, `ptrn-radio-group-item`
- `ptrn-rating`
- `ptrn-search`, `ptrn-search-item`
- `ptrn-segmented-control`, `ptrn-segmented-control-item`
- `ptrn-select`, `ptrn-select-item`
- `ptrn-site-alert`
- `ptrn-skeleton`
- `ptrn-skeleton-text`
- `ptrn-slider`
- `ptrn-snackbar`, `ptrn-snackbar-manager`
- `ptrn-step-indicator`, `ptrn-step-indicator-item`
- `ptrn-switch`
- `ptrn-switch-option`
- `ptrn-tab-group`, `ptrn-tab-group-item`
- `ptrn-table`
- `ptrn-tag`
- `ptrn-textarea`
- `ptrn-time-picker`
- `ptrn-tooltip`
- `ptrn-txt`

## Use the hosted files

No build step. Load the `@ptrn/styles` tokens and a theme so the elements pick up the design tokens, then the elements.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ptrn/styles/tokens.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ptrn/styles/themes/default.css" />
<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web/dist/cdn/ptrn-web.min.js"></script>

<ptrn-accordion>
    <ptrn-accordion-item heading="How do I reset my password?" subtitle="Account">
        Select Forgot password on the sign-in page. We will email you a link to choose a new password.
    </ptrn-accordion-item>
    <ptrn-accordion-item heading="Can I change my plan later?" subtitle="Billing">
        Yes. Go to Settings, then Billing, and choose a new plan. The change starts on your next billing date.
    </ptrn-accordion-item>
</ptrn-accordion>
```

## Use it from npm

```sh
npm install @ptrn/web
```

```js
import '@ptrn/web/Accordion'; // registers ptrn-accordion and ptrn-accordion-item
```

Importing a component registers its elements, and loading a module twice is safe. Import from `@ptrn/web` to register everything. Bundlers get one JavaScript module per component with `lit` left external so it is deduplicated.

## The Custom Elements Manifest

The build writes `dist/custom-elements.json`, a [Custom Elements Manifest](https://custom-elements-manifest.open-wc.org)
of every element: tags, attributes, properties, events, slots and parts, from the element sources. `package.json` points
to it through `customElements`, so editors with manifest support autocomplete the tags, the docs site renders its
Elements tables from it, and tooling can import it as `@ptrn/web/custom-elements.json`.

## Accordion

| Element               | Attribute or slot | Notes                                                                        |
| --------------------- | ----------------- | ---------------------------------------------------------------------------- |
| `ptrn-accordion`      | `multiple`        | Lets several panels stay open. By default opening a panel closes the others. |
| `ptrn-accordion-item` | `heading`         | The title. Named `heading` because `title` is the native tooltip attribute.  |
|                       | `subtitle`        | A second line under the heading.                                             |
|                       | `open`            | Whether the panel is open. Ignored while `disabled`.                         |
|                       | `disabled`        | Prevents toggling.                                                           |
|                       | default slot      | The panel content.                                                           |
|                       | `slot="leading"`  | Shown before the heading.                                                    |
|                       | `slot="trailing"` | Shown after the heading, before the arrow.                                   |

The `ptrn-toggle` event fires on an item after the user opens or closes it. It bubbles and is composed, and `event.detail.open` is the new state.

## License

MIT. `NOTICE.md` in this package credits the work it builds on.
