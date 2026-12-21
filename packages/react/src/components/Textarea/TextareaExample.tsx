import { useState } from 'react';
import { Textarea, TextareaProps } from '.';
import { Field } from '-/components/Field';
import { ComponentExample } from '-/utils/demo';

export const TextareaExample: ComponentExample<TextareaProps> = {
    defaultState: {
        'aria-label': 'Message',
    },
    render: ({ props, Component }) => <Component {...props} />,
    presets: [
        {
            label: 'Character count',
            propState: {
                'aria-label': 'Describe the issue',
                name: 'issue',
                maxLength: 500,
                showCharacterCount: true,
                value: 'The streetlight at the corner of 5th and Main has been out since Tuesday.',
            },
        },
    ],
    variants: {
        showCharacterCount: false,
    },
    containerStyle: {
        width: 320,
        padding: 0,
    },
    sections: [
        {
            title: 'Character count',
            description:
                'With `showCharacterCount` and `maxLength` the field shows a CharacterCount under it. The limit is soft: the field keeps text past it and is marked invalid.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { Textarea } from '@ptrn/react/Textarea';

() => {
    const [value, setValue] = useState<string>();

    return (
        <div style={{ width: 320 }}>
            <Field
                controlId="textarea-character-count"
                helperText="Include as much detail as you can."
                label="Describe the issue"
            >
                <Textarea
                    id="textarea-character-count"
                    maxLength={500}
                    name="issue"
                    onChange={setValue}
                    showCharacterCount
                    value={value}
                />
            </Field>
        </div>
    );
};`}
                />
            ),
        },
    ],
};

export const Usage = () => {
    const [value, setValue] = useState<string | undefined>('');

    return (
        <div style={{ width: 320 }}>
            <Field controlId="example-textarea" helperText="Include as much detail as you can." label="Message">
                <Textarea id="example-textarea" name="example-name" onChange={setValue} value={value} />
            </Field>
        </div>
    );
};
