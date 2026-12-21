import checkCircleIcon from '@ptrn/icons/CheckCircle.svg';
import uncheckedIcon from '@ptrn/icons/RadioButtonUnchecked.svg';
import { ReactiveController, ReactiveControllerHost, html } from 'lit';
import { icon } from './icon';

/**
 * The Web Component counterparts of the React CharacterCount and ValidationChecklist utilities, which Input, Textarea
 * and Password render inside their own shadow root under the control. Pair them with `src/styles/_field-helpers.scss`.
 */

/** The ids of the helpers inside a field control's shadow root, for the control's aria-describedby. */
export const HELPER_IDS = {
    characterCountHint: 'character-count-hint',
    validationChecklist: 'validation-checklist',
} as const;

/** The count under the field, as in React: allowed while empty, then left, then over the limit. */
export function characterCountMessage(length: number, maxLength: number) {
    const plural = (count: number) => (count === 1 ? 'character' : 'characters');
    if (length === 0) return `${maxLength} ${plural(maxLength)} allowed`;
    const left = maxLength - length;
    if (left >= 0) return `${left} ${plural(left)} left`;
    return `${-left} ${plural(-left)} over limit`;
}

/** A requirement of the ValidationChecklist: a label and a regular expression or function the value must pass. */
export type ValidationRequirement = { label: string; test: RegExp | string | ((value: string) => boolean) };

/** Whether the value meets the requirement. */
export function meetsRequirement(requirement: ValidationRequirement, value: string) {
    const { test } = requirement;
    if (typeof test === 'function') return test(value);
    // A string is the source of a regular expression, so requirements can come from JSON.
    if (typeof test === 'string') return new RegExp(test).test(value);
    if (test instanceof RegExp) return new RegExp(test.source, test.flags.replace(/[gy]/g, '')).test(value);
    return false;
}

/**
 * A polite announcement that waits for the user to pause: each `schedule` replaces the last, and the text reaches the
 * live region only after `delay` milliseconds without another.
 */
export class DelayedAnnouncement implements ReactiveController {
    text = '';
    private _timer: ReturnType<typeof setTimeout> | undefined;

    constructor(
        private readonly _host: ReactiveControllerHost,
        private readonly _delay = 1000,
    ) {
        _host.addController(this);
    }

    schedule(next: () => string) {
        clearTimeout(this._timer);
        this._timer = setTimeout(() => {
            this.text = next();
            this._host.requestUpdate();
        }, this._delay);
    }

    hostDisconnected() {
        clearTimeout(this._timer);
    }
}

/** The CharacterCount: a hidden hint with the limit, the visible message and a polite status. */
export function renderCharacterCount(value: string, maxLength: number, announced: string) {
    const over = value.length > maxLength;
    return html`<div data-ptrn-utility="character-count" ?data-over=${over}>
        <span data-sr-only id=${HELPER_IDS.characterCountHint}>You can enter up to ${maxLength} characters</span>
        <span aria-hidden="true" data-character-count-message>${characterCountMessage(value.length, maxLength)}</span>
        <span aria-live="polite" data-character-count-status data-sr-only>${announced}</span>
    </div>`;
}

/** The summary the ValidationChecklist announces. */
export const checklistSummary = (value: string, requirements: ValidationRequirement[]) =>
    `${requirements.filter((requirement) => meetsRequirement(requirement, value)).length} of ${
        requirements.length
    } requirements met`;

/** The ValidationChecklist: a heading, a list named by it with each requirement met or not, and a polite status. */
export function renderValidationChecklist(
    value: string,
    requirements: ValidationRequirement[],
    heading: string,
    announced: string,
) {
    const headingId = `${HELPER_IDS.validationChecklist}-heading`;
    return html`<div data-ptrn-utility="validation-checklist">
        <p data-validation-checklist-heading id=${headingId}>${heading}</p>
        <ul aria-labelledby=${headingId} id=${HELPER_IDS.validationChecklist}>
            ${requirements.map((requirement) => {
                const met = meetsRequirement(requirement, value);
                return html`<li ?data-met=${met}>
                    ${icon(met ? checkCircleIcon : uncheckedIcon)}<span>${requirement.label}</span
                    ><span data-sr-only>${met ? ', met' : ', not met'}</span>
                </li>`;
            })}
        </ul>
        <span aria-live="polite" data-sr-only data-validation-checklist-status>${announced}</span>
    </div>`;
}
