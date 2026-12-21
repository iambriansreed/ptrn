import { useState } from 'react';
import { CharacterCountProps } from '.';
import { Field } from '-/components/Field';
import { Input } from '-/components/Input';
import { Textarea } from '-/components/Textarea';
import { ComponentExample } from '-/utils/demo';

// The demo shows the count where it is used: under an Input and under a Textarea, both with showCharacterCount. The
// value and maxLength controls drive the Input; the Textarea keeps its own text so the two can be compared.
function CharacterCountDemo({
    id,
    value,
    maxLength,
    onChange,
}: Pick<CharacterCountProps, 'id' | 'maxLength' | 'value'> & { onChange: (value?: string) => void }) {
    const [details, setDetails] = useState<string | undefined>(
        'Bring gloves and water. We will meet at the north gate and work until noon.',
    );

    return (
        <div style={{ display: 'grid', gap: 24 }}>
            <Field controlId={`${id}-input`} helperText="Shown on the public calendar." label="Event name">
                <Input
                    id={`${id}-input`}
                    maxLength={maxLength}
                    name="event-name"
                    onChange={onChange}
                    showCharacterCount
                    value={value}
                />
            </Field>
            <Field controlId={`${id}-textarea`} label="Event details">
                <Textarea
                    id={`${id}-textarea`}
                    maxLength={maxLength * 2}
                    name="event-details"
                    onChange={setDetails}
                    showCharacterCount
                    value={details}
                />
            </Field>
        </div>
    );
}

export const CharacterCountExample: ComponentExample<CharacterCountProps> = {
    containerStyle: { width: 320 },
    defaultState: { id: 'character-count-demo', maxLength: 50, value: 'Community garden cleanup' },
    disableProps: ['id', 'owner', 'announceDelay'],
    render: ({ props, setState }) => (
        <CharacterCountDemo
            id={props.id}
            maxLength={props.maxLength}
            onChange={(value) => setState({ value: value ?? '' })}
            value={props.value}
        />
    ),
    variants: false,
};

// eslint-disable-next-line react/no-multi-comp
export const Usage = () => {
    const [name, setName] = useState<string>();
    const [details, setDetails] = useState<string>();

    return (
        <div style={{ width: 320, display: 'grid', gap: 24 }}>
            <Field controlId="example-count-input" helperText="Shown on the public calendar." label="Event name">
                <Input
                    id="example-count-input"
                    maxLength={25}
                    name="event-name"
                    onChange={setName}
                    showCharacterCount
                    value={name}
                />
            </Field>
            <Field controlId="example-count-textarea" label="Event details">
                <Textarea
                    id="example-count-textarea"
                    maxLength={200}
                    name="event-details"
                    onChange={setDetails}
                    showCharacterCount
                    value={details}
                />
            </Field>
        </div>
    );
};
