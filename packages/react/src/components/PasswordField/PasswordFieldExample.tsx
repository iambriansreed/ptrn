import { PasswordFieldProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const base = {
    autoComplete: 'new-password',
    label: 'Password',
    name: 'password',
    value: '',
} satisfies Partial<PasswordFieldProps>;

/** What the field adds to Password: the helper text, the required mark and the error. */
export const presets: Preset<PasswordFieldProps>[] = [
    { label: 'Helper text', propState: { ...base, helperText: 'Use at least 12 characters.' } },
    { label: 'Required', propState: { ...base, helperText: 'Use at least 12 characters.', required: true } },
    { label: 'Error', propState: { ...base, errorMessage: 'Your password needs at least 12 characters.' } },
];

export const PasswordFieldExample: ComponentExample<PasswordFieldProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { ...base, helperText: 'Use at least 12 characters.' },
    presets,
    sections: [
        {
            title: 'Validation checklist',
            description:
                'With `requirements` the field shows a ValidationChecklist that ticks off each rule as the user types.',
            location: 'beforeDemo',
            content: ({ CodePlayground }) => (
                <CodePlayground
                    defaultCode={`import { PasswordField } from '@ptrn/react/PasswordField';

() => {
    const [value, setValue] = useState<string>();

    return (
        <div style={{ width: 320 }}>
            <PasswordField
                autoComplete="new-password"
                label="Create a password"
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
        </div>
    );
};`}
                />
            ),
        },
    ],
};
