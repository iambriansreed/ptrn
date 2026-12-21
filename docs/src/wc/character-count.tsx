import '@ptrn/web/Input';
import '@ptrn/web/Textarea';
import { ComponentType } from 'react';
import { defined, elementHtml, useElementEvent, USAGE_DESCRIPTION } from 'src/wc/field-demo';
import { SCRIPT } from 'src/wc/field-wrapper';
import { WebComponentDemo } from 'src/wc/types';

const PtrnInput = 'ptrn-input' as unknown as ComponentType<any>;
const PtrnTextarea = 'ptrn-textarea' as unknown as ComponentType<any>;

const GRID = { display: 'grid', gap: 24 } as const;

const number = (value: unknown, fallback: number) =>
    typeof value === 'number' && !Number.isNaN(value) ? value : fallback;

const DETAILS = 'Bring gloves and water. We will meet at the north gate and work until noon.';

type CountProps = { maxLength?: number; value?: string; onChange?: (value: string) => void };

/** The CharacterCount demo: the count under a `ptrn-input` and a `ptrn-textarea`, both with `show-character-count`. */
function CharacterCountWc({ maxLength, value, onChange }: CountProps) {
    const limit = number(maxLength, 50);
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        onChange?.(event.detail.value),
    );
    return (
        <div style={GRID}>
            <PtrnInput
                {...defined(countAttributes('Event name', 'event-name', limit, value))}
                helper-text="Shown on the public calendar."
                ref={ref}
            />
            <PtrnTextarea {...defined(countAttributes('Event details', 'event-details', limit * 2, DETAILS))} />
        </div>
    );
}

const countAttributes = (label: string, name: string, maxlength: number, value?: string) => ({
    label,
    name,
    maxlength,
    value: value || undefined,
    'show-character-count': '',
});

function characterCountToHtml(props: Record<string, unknown>) {
    const { maxLength, value } = props as CountProps;
    const limit = number(maxLength, 50);
    return [
        elementHtml('ptrn-input', {
            ...countAttributes('Event name', 'event-name', limit, value),
            'helper-text': 'Shown on the public calendar.',
        }),
        elementHtml('ptrn-textarea', countAttributes('Event details', 'event-details', limit * 2, DETAILS)),
    ].join('\n');
}

export const characterCountWc: WebComponentDemo = {
    tag: 'ptrn-input',
    usage: `${SCRIPT}

<form style="width: 320px; display: grid; gap: 24px">
    <ptrn-input label="Event name" helper-text="Shown on the public calendar." name="event-name" maxlength="25" show-character-count></ptrn-input>
    <ptrn-textarea label="Event details" name="event-details" maxlength="200" show-character-count></ptrn-textarea>
</form>`,
    usageDescription: `${USAGE_DESCRIPTION} CharacterCount has no element of its own: \`ptrn-input\` and \`ptrn-textarea\` show it with \`show-character-count\` and \`maxlength\`, and announce the count once the user pauses typing.`,
    Wrapper: CharacterCountWc,
    toHtml: characterCountToHtml,
};
