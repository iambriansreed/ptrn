import './validation-checklist.scss';
import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { SvgRadioButtonUnchecked } from '@ptrn/icons/RadioButtonUnchecked';
import { useEffect, useState } from 'react';
import { useTimeout } from '-/hooks/useTimeout';
import { CommonProps } from '-/types/common';

export type ValidationRequirement = {
    /**
     * What the value needs, as the user reads it: "At least 12 characters", "One number".
     *
     * @required
     */
    label: string;
    /**
     * Whether the value meets it: a regular expression the value must match (or its source as a string, such as
     * `'[A-Z]'`), or a function that returns true when it does.
     *
     * @required
     */
    test: RegExp | string | ((value: string) => boolean);
};

/** The id of the checklist, for a control's aria-describedby. */
export const validationChecklistId = (id: string) => `${id}-validation-checklist`;

/** Whether the value meets the requirement. */
export function meetsRequirement(requirement: ValidationRequirement, value: string | undefined) {
    const text = value ?? '';
    const { test } = requirement;
    if (typeof test === 'function') return test(text);
    if (typeof test === 'string') return new RegExp(test).test(text);
    if (test instanceof RegExp) {
        // A global or sticky expression keeps lastIndex between calls, so test against a fresh copy.
        return new RegExp(test.source, test.flags.replace(/[gy]/g, '')).test(text);
    }
    return false;
}

export type ValidationChecklistProps = CommonProps<'owner'> & {
    /**
     * The id of the control the checklist belongs to. The list gets the id `${id}-validation-checklist`, which the
     * control lists in its aria-describedby.
     *
     * @required
     */
    id: string;
    /**
     * The value to check.
     *
     * @required
     */
    value: string | undefined;
    /**
     * The requirements, in the order they show.
     *
     * @type Array<ValidationRequirement>
     * @required
     */
    requirements: ValidationRequirement[];
    /**
     * The heading above the list, which also names it.
     *
     * @default Requirements
     */
    heading?: string;
    /**
     * How long, in milliseconds, the checklist waits after the last change before it announces how many requirements
     * are met.
     *
     * @default 1000
     */
    announceDelay?: number;
};

/**
 * A checklist under a field that ticks off each requirement as the value meets it.
 *
 * Input and Password show it with `requirements`. Use it on its own only for a custom control.
 *
 * It never marks the field invalid: that is for the form to decide on submit.
 *
 * @example
 *     import { ValidationChecklist } from '@ptrn/react/ValidationChecklist';
 *
 *     () => {
 *         const [code, setCode] = useState<string>();
 *         const [password, setPassword] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320, display: 'grid', gap: 24 }}>
 *                 <Field controlId="example-checklist-input" label="Code">
 *                     <Input
 *                         id="example-checklist-input"
 *                         name="code"
 *                         onChange={setCode}
 *                         requirements={[
 *                             { label: 'Use at least one uppercase character', test: '[A-Z]' },
 *                             { label: 'Use at least one number', test: '\\d' },
 *                             { label: 'Use at least 8 characters', test: '^.{8,}$' },
 *                         ]}
 *                         requirementsHeading="Code requirements"
 *                         value={code}
 *                     />
 *                 </Field>
 *                 <Field controlId="example-checklist-password" label="Create a password">
 *                     <Password
 *                         autoComplete="new-password"
 *                         id="example-checklist-password"
 *                         name="new-password"
 *                         onChange={setPassword}
 *                         requirements={[
 *                             { label: 'At least 12 characters', test: '^.{12,}$' },
 *                             { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
 *                         ]}
 *                         requirementsHeading="Your password must have"
 *                         value={password}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Validation
 * @name ValidationChecklist
 * @phase Utility
 */
export function ValidationChecklist({
    id,
    value,
    requirements,
    heading = 'Requirements',
    announceDelay = 1000,
    owner,
}: ValidationChecklistProps) {
    const listId = validationChecklistId(id);
    const headingId = `${listId}-heading`;
    const results = requirements.map((requirement) => meetsRequirement(requirement, value));
    const metCount = results.filter(Boolean).length;
    const summary = `${metCount} of ${requirements.length} requirements met`;

    // Announce only after the value changes, and only once the user pauses, so typing is not interrupted.
    const [announced, setAnnounced] = useState('');
    const [shownValue, setShownValue] = useState(value ?? '');
    const [touched, setTouched] = useState(false);
    if (shownValue !== (value ?? '')) {
        setShownValue(value ?? '');
        setTouched(true);
    }
    const timeout = useTimeout();
    useEffect(() => {
        if (!touched) return;
        timeout.set(() => setAnnounced(summary), announceDelay);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [summary, touched, announceDelay]);

    return (
        <div data-ptrn-owner={owner || undefined} data-ptrn-utility="validation-checklist">
            <p data-validation-checklist-heading id={headingId}>
                {heading}
            </p>
            <ul aria-labelledby={headingId} id={listId}>
                {requirements.map((requirement, index) => {
                    const met = results[index];
                    return (
                        <li data-met={met || undefined} key={requirement.label}>
                            {met ? <SvgCheckCircle aria-hidden /> : <SvgRadioButtonUnchecked aria-hidden />}
                            <span>{requirement.label}</span>
                            <span data-sr-only>{met ? ', met' : ', not met'}</span>
                        </li>
                    );
                })}
            </ul>
            <span aria-live="polite" data-sr-only data-validation-checklist-status>
                {announced}
            </span>
        </div>
    );
}
