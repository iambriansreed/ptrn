import { LitElement, html } from 'lit';
import { define } from '../../utils/define';
import styles from './button-group.scss';

/**
 * A row of related buttons, as a list. The default group spaces the buttons apart and stacks them on narrow screens;
 * the segmented group joins them edge to edge. A docked group stays at the bottom of the viewport.
 *
 * Follows the USWDS button group (`usa-button-group`). The element is the list (`role="list"`) and each child
 * `ptrn-button` becomes a list item.
 *
 * How the React props carry over:
 *
 * | React                  | Web Component                 | Note                                             |
 * | ---------------------- | ----------------------------- | ------------------------------------------------ |
 * | `buttons[]`            | child `<ptrn-button>`s        | One per button, in order. Set `variant` on each. |
 * | `buttons[].onClick`    | `click` on each `ptrn-button` |                                                  |
 * | `variant`              | `variant` attribute           | `default` or `segmented`.                        |
 * | `width`                | `width` attribute             | `fill` stretches every child button.             |
 * | `align`                | `align` attribute             | `start`, `end` or `spread`.                      |
 * | `docked`               | `docked` attribute            |                                                  |
 * | other props (`aria-*`) | attributes on the element     | The element is the list.                         |
 *
 * @element ptrn-button-group
 * @slot - The `ptrn-button` elements.
 */
export class PtrnButtonGroup extends LitElement {
    static properties = {
        variant: { type: String, reflect: true },
        width: { type: String, reflect: true },
        align: { type: String, reflect: true },
        docked: { type: Boolean, reflect: true },
    };

    static styles = styles;

    /** `default` spaces the buttons and stacks them below 480px; `segmented` joins them in one row. */
    declare variant: 'default' | 'segmented';
    /** `hug` sizes each button to its label; `fill` shares the row equally. */
    declare width: 'fill' | 'hug';
    /** Where the buttons sit in the row; `spread` pushes the first and last to the two ends. */
    declare align: 'end' | 'spread' | 'start';
    /** Pins the group to the bottom of the viewport on a raised bar. */
    declare docked: boolean;

    constructor() {
        super();
        this.variant = 'default';
        this.width = 'hug';
        this.align = 'start';
        this.docked = false;
    }

    connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
    }

    /** Every child is a list item, as each `li` is in React. */
    private _onSlotChange(event: Event) {
        const slot = event.target as HTMLSlotElement;
        for (const element of slot.assignedElements()) {
            if (!element.hasAttribute('role')) element.setAttribute('role', 'listitem');
        }
    }

    render() {
        return html`<div data-list><slot @slotchange=${this._onSlotChange}></slot></div>`;
    }
}

define('ptrn-button-group', PtrnButtonGroup);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-button-group': PtrnButtonGroup;
    }
}
