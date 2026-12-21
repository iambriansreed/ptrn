import { LitElement, html, nothing } from 'lit';
import { unsafeStatic, html as staticHtml } from 'lit/static-html.js';
import { define } from '../../utils/define';
import styles from './step-indicator.scss';

type Status = 'complete' | 'current' | 'incomplete';

/** A step's name: the property once the item is upgraded, the attribute before. */
const label = (item: Element) =>
    String((item as Partial<{ label: string }>).label || item.getAttribute('label') || '').trim();

/**
 * Shows where the user is in a multi-step process: a segment per step, filled for the completed ones, with a heading
 * that reads "Step 2 of 5" and names the current step.
 *
 * Follows the USWDS step indicator (`usa-step-indicator`). The steps are `ptrn-step-indicator-item` children; the
 * indicator draws them as one ordered list in its shadow root.
 *
 * How the React props carry over:
 *
 * | React          | Web Component                       | Note                                               |
 * | -------------- | ----------------------------------- | -------------------------------------------------- |
 * | `steps[]`      | child `<ptrn-step-indicator-item>`s | One per step, in order, its name in `label`.       |
 * | `currentStep`  | `current-step` attribute            | Counts from 1, clamped to the steps there are.     |
 * | `heading`      | `heading` attribute                 | Text; defaults to the current step's name.         |
 * | `headingLevel` | `heading-level` attribute           | 2 to 6; 2 by default.                              |
 * | `labels`       | `no-labels` attribute               | Present hides the labels (React `labels={false}`). |
 * | `counters`     | `counters` attribute                | `none` (default), `default` or `small`.            |
 * | `centered`     | `centered` attribute                |                                                    |
 *
 * @element ptrn-step-indicator
 */
export class PtrnStepIndicator extends LitElement {
    static properties = {
        currentStep: { type: Number, attribute: 'current-step' },
        heading: { type: String },
        headingLevel: { type: Number, attribute: 'heading-level' },
        noLabels: { type: Boolean, attribute: 'no-labels', reflect: true },
        counters: { type: String, reflect: true },
        centered: { type: Boolean, reflect: true },
    };

    static styles = styles;

    /** The step the user is on, counting from 1. The steps before it are complete. */
    declare currentStep: number;
    /** The text of the heading after "Step N of M". Defaults to the current step's name. */
    declare heading: string;
    /** The level of the heading element, 2 to 6. */
    declare headingLevel: number;
    /** Hides the labels; the segments become decorative and only the heading speaks. */
    declare noLabels: boolean;
    /** Numbered circles on the segments: `none`, `default` (40px) or `small` (24px). They need labels. */
    declare counters: 'default' | 'none' | 'small';
    /** Centers the labels and counters under their segments. */
    declare centered: boolean;

    private readonly _observer = new MutationObserver(() => this.requestUpdate());

    constructor() {
        super();
        this.currentStep = 1;
        this.heading = '';
        this.headingLevel = 2;
        this.noLabels = false;
        this.counters = 'none';
        this.centered = false;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, { childList: true, attributes: true, subtree: true });
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    render() {
        const steps = [...this.children].filter((child) => child.localName === 'ptrn-step-indicator-item').map(label);
        const total = steps.length;
        const requested = Number.isFinite(this.currentStep) ? Math.floor(this.currentStep) : 1;
        const current = Math.max(1, Math.min(requested, total));
        const status = (number: number): Status =>
            number < current ? 'complete' : number === current ? 'current' : 'incomplete';
        const labels = !this.noLabels;
        const level = [2, 3, 4, 5, 6].includes(this.headingLevel) ? this.headingLevel : 2;
        const tag = unsafeStatic(`h${level}`);

        return html`<div
            data-centered=${this.centered ? '' : nothing}
            data-counters=${labels && this.counters && this.counters !== 'none' ? this.counters : nothing}
            data-labels=${labels ? '' : nothing}
            data-ptrn="step-indicator"
        >
            <ol aria-hidden=${labels ? nothing : 'true'} data-segments>
                ${steps.map((name, index) => {
                    const stepStatus = status(index + 1);
                    return html`<li
                        aria-current=${labels && stepStatus === 'current' ? 'step' : nothing}
                        data-segment
                        data-status=${stepStatus}
                    >
                        ${
                            labels
                                ? html`<span data-segment-label
                                      >${name}${
                                          stepStatus === 'complete'
                                              ? html`<span data-sr-only> completed</span>`
                                              : stepStatus === 'incomplete'
                                                ? html`<span data-sr-only> not completed</span>`
                                                : nothing
                                      }</span
                                  >`
                                : nothing
                        }
                    </li>`;
                })}
            </ol>
            ${
                total
                    ? html`<div data-header>
                          ${staticHtml`<${tag} data-heading
                          ><span data-heading-counter
                              ><span data-sr-only>Step </span><span data-current-step>${current}</span>
                              <span data-total-steps>of ${total}</span></span
                          ><span data-heading-text>${this.heading || steps[current - 1]}</span></${tag}
                      >`}
                      </div>`
                    : nothing
            }
        </div>`;
    }
}

define('ptrn-step-indicator', PtrnStepIndicator);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-step-indicator': PtrnStepIndicator;
    }
}
