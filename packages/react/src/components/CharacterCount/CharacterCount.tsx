import './character-count.scss';
import { useEffect, useState } from 'react';
import { useTimeout } from '-/hooks/useTimeout';
import { CommonProps } from '-/types/common';

/** The id of the hidden hint that tells assistive technology the limit, for a control's aria-describedby. */
export const characterCountHintId = (id: string) => `${id}-character-count-hint`;

/**
 * The message under the field: how many characters are allowed, left, or over the limit.
 *
 * @param length The number of characters in the field.
 * @param maxLength The most characters the field should hold.
 */
export function characterCountMessage(length: number, maxLength: number) {
    const plural = (count: number) => (count === 1 ? 'character' : 'characters');
    if (length === 0) return `${maxLength} ${plural(maxLength)} allowed`;
    const left = maxLength - length;
    if (left >= 0) return `${left} ${plural(left)} left`;
    return `${-left} ${plural(-left)} over limit`;
}

/** Whether the value holds more characters than maxLength allows. */
export const isOverCharacterCount = (value: string | undefined, maxLength: number | undefined) =>
    maxLength !== undefined && (value?.length ?? 0) > maxLength;

export type CharacterCountProps = CommonProps<'owner'> & {
    /**
     * The id of the control the count belongs to. The hidden hint gets the id `${id}-character-count-hint`, which the
     * control lists in its aria-describedby.
     *
     * @required
     */
    id: string;
    /**
     * The text in the field.
     *
     * @required
     */
    value: string | undefined;
    /**
     * The most characters the field should hold. Typing past it is allowed, so pasted text is never cut off silently;
     * the message says how far over the limit the text is.
     *
     * @required
     * @minimum 1
     */
    maxLength: number;
    /**
     * How long, in milliseconds, the count waits after the last keystroke before it is announced.
     *
     * @default 1000
     */
    announceDelay?: number;
};

/**
 * A live count of the characters left under a text field.
 *
 * Input and Textarea show it with `showCharacterCount` and `maxLength`. Use it on its own only for a custom control.
 *
 * The limit is soft, as in USWDS: the field keeps what the user types or pastes and the message turns into "3 characters
 * over limit". Input and Textarea then mark themselves invalid. CharacterCount on its own can't reach your control, so
 * pass `aria-invalid={isOverCharacterCount(value, maxLength)}` (or your control's `invalid` prop) yourself, and add
 * `characterCountHintId(id)` to its aria-describedby.
 *
 * @example
 *     import { CharacterCount } from '@ptrn/react/CharacterCount';
 *
 *     () => {
 *         const [name, setName] = useState<string>();
 *         const [details, setDetails] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320, display: 'grid', gap: 24 }}>
 *                 <Field controlId="example-count-input" helperText="Shown on the public calendar." label="Event name">
 *                     <Input
 *                         id="example-count-input"
 *                         maxLength={25}
 *                         name="event-name"
 *                         onChange={setName}
 *                         showCharacterCount
 *                         value={name}
 *                     />
 *                 </Field>
 *                 <Field controlId="example-count-textarea" label="Event details">
 *                     <Textarea
 *                         id="example-count-textarea"
 *                         maxLength={200}
 *                         name="event-details"
 *                         onChange={setDetails}
 *                         showCharacterCount
 *                         value={details}
 *                     />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Character count
 * @name CharacterCount
 * @phase Utility
 */
export function CharacterCount({ id, value, maxLength, announceDelay = 1000, owner }: CharacterCountProps) {
    const length = value?.length ?? 0;
    const message = characterCountMessage(length, maxLength);
    const over = length > maxLength;

    // The live region trails the visible message, so a screen reader hears the count once the user pauses rather than
    // on every keystroke. It starts empty: the limit is already in the hint, so nothing is announced on load.
    const [announced, setAnnounced] = useState('');
    const [typed, setTyped] = useState(false);
    const timeout = useTimeout();

    const [shownLength, setShownLength] = useState(length);
    if (shownLength !== length) {
        setShownLength(length);
        setTyped(true);
    }

    useEffect(() => {
        if (!typed) return;
        timeout.set(() => setAnnounced(message), announceDelay);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message, typed, announceDelay]);

    return (
        <div data-over={over || undefined} data-ptrn-owner={owner || undefined} data-ptrn-utility="character-count">
            <span data-sr-only id={characterCountHintId(id)}>
                {`You can enter up to ${maxLength} characters`}
            </span>
            <span aria-hidden data-character-count-message>
                {message}
            </span>
            <span aria-live="polite" data-character-count-status data-sr-only>
                {announced}
            </span>
        </div>
    );
}
