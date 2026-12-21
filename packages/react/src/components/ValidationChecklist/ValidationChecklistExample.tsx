import { useState } from 'react';
import { ValidationChecklistProps } from '.';
import { Field } from '-/components/Field';
import { Input } from '-/components/Input';
import { Password } from '-/components/Password';
import { ComponentExample } from '-/utils/demo';

const PASSWORD_REQUIREMENTS = [
    { label: 'At least 12 characters', test: '^.{12,}$' },
    { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
];

// The demo shows the checklist where it is used: under an Input and under a Password, both with requirements. The
// value and heading controls drive the Input; the Password keeps its own text.
function ValidationChecklistDemo({
    id,
    value,
    heading,
    requirements,
    onChange,
}: Pick<ValidationChecklistProps, 'heading' | 'id' | 'requirements' | 'value'> & {
    onChange: (value?: string) => void;
}) {
    const [password, setPassword] = useState<string | undefined>('garden');

    return (
        <div style={{ display: 'grid', gap: 24 }}>
            <Field controlId={`${id}-input`} label="Code">
                <Input
                    id={`${id}-input`}
                    name="code"
                    onChange={onChange}
                    requirements={requirements}
                    requirementsHeading={heading}
                    value={value}
                />
            </Field>
            <Field controlId={`${id}-password`} label="Create a password">
                <Password
                    autoComplete="new-password"
                    id={`${id}-password`}
                    name="new-password"
                    onChange={setPassword}
                    requirements={PASSWORD_REQUIREMENTS}
                    requirementsHeading="Your password must have"
                    value={password}
                />
            </Field>
        </div>
    );
}

export const ValidationChecklistExample: ComponentExample<ValidationChecklistProps> = {
    containerStyle: { width: 320 },
    defaultState: {
        id: 'validation-checklist-demo',
        heading: 'Code requirements',
        value: 'Abc',
        requirements: [
            { label: 'Use at least one uppercase character', test: '[A-Z]' },
            { label: 'Use at least one number', test: '\\d' },
            { label: 'Use at least 8 characters', test: '^.{8,}$' },
        ],
    },
    disableProps: ['id', 'owner', 'announceDelay', 'requirements'],
    render: ({ props, setState }) => (
        <ValidationChecklistDemo
            heading={props.heading}
            id={props.id}
            onChange={(value) => setState({ value: value ?? '' })}
            requirements={props.requirements}
            value={props.value}
        />
    ),
    variants: false,
};

// eslint-disable-next-line react/no-multi-comp
export const Usage = () => {
    const [code, setCode] = useState<string>();
    const [password, setPassword] = useState<string>();

    return (
        <div style={{ width: 320, display: 'grid', gap: 24 }}>
            <Field controlId="example-checklist-input" label="Code">
                <Input
                    id="example-checklist-input"
                    name="code"
                    onChange={setCode}
                    requirements={[
                        { label: 'Use at least one uppercase character', test: '[A-Z]' },
                        { label: 'Use at least one number', test: '\\d' },
                        { label: 'Use at least 8 characters', test: '^.{8,}$' },
                    ]}
                    requirementsHeading="Code requirements"
                    value={code}
                />
            </Field>
            <Field controlId="example-checklist-password" label="Create a password">
                <Password
                    autoComplete="new-password"
                    id="example-checklist-password"
                    name="new-password"
                    onChange={setPassword}
                    requirements={PASSWORD_REQUIREMENTS}
                    requirementsHeading="Your password must have"
                    value={password}
                />
            </Field>
        </div>
    );
};
