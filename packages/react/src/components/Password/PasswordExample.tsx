import { useState } from 'react';
import { Password, PasswordProps } from '.';
import { Field } from '-/components/Field';
import { ComponentExample } from '-/utils/demo';

export const PasswordExample: ComponentExample<PasswordProps> = {
    defaultState: {
        'aria-label': 'Password',
    },
    containerStyle: { width: 320, padding: 0 },
    presets: [
        {
            label: 'New password',
            propState: {
                'aria-label': 'Create a password',
                name: 'new-password',
                autoComplete: 'new-password',
                requirementsHeading: 'Your password must have',
                requirements: [
                    { label: 'At least 12 characters', test: '^.{12,}$' },
                    { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
                    { label: 'One number or symbol', test: '[\\d\\W]' },
                ],
                value: '',
            },
        },
    ],
    sections: [
        {
            title: 'Validation checklist',
            description:
                'With `requirements` the field shows a ValidationChecklist that ticks off each rule as the user types.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { Password } from '@ptrn/react/Password';

() => {
    const [value, setValue] = useState<string>();

    return (
        <div style={{ width: 320 }}>
            <Field controlId="password-requirements" label="Create a password">
                <Password
                    autoComplete="new-password"
                    id="password-requirements"
                    name="new-password"
                    onChange={setValue}
                    requirements={[
                        { label: 'At least 12 characters', test: '^.{12,}$' },
                        { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
                        { label: 'One number or symbol', test: '[\\\\d\\\\W]' },
                    ]}
                    requirementsHeading="Your password must have"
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
        <div>
            <Field controlId="example-password" helperText="Use at least 12 characters." label="Password">
                <Password id="example-password" name="password" onChange={(next) => setValue(next)} value={value} />
            </Field>
        </div>
    );
};
