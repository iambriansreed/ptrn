/* eslint-disable react/no-multi-comp */
import { useState } from 'react';
import { Form, FormProps } from '.';
import { Button } from '-/components/Button';
import { InputField } from '-/components/InputField';
import { INPUT_MASKS } from '-/components/InputMask';
import { PasswordField } from '-/components/PasswordField';
import { SelectField } from '-/components/SelectField';
import { ComponentExample, Preset } from '-/utils/demo';

type FormExampleProps = Omit<FormProps, 'children'> & { template: 'address' | 'name' | 'sign-in' };

const STATES = [
    { value: 'AL', label: 'AL - Alabama' },
    { value: 'AK', label: 'AK - Alaska' },
    { value: 'AZ', label: 'AZ - Arizona' },
    { value: 'CA', label: 'CA - California' },
    { value: 'DC', label: 'DC - District of Columbia' },
    { value: 'NY', label: 'NY - New York' },
    { value: 'TX', label: 'TX - Texas' },
];

/** The USWDS form templates the presets follow: sign in, address and name. */
export const presets: Preset<FormExampleProps>[] = [
    {
        label: 'Sign in',
        propState: { template: 'sign-in', legend: 'Access your account', large: false, requiredNote: false },
    },
    {
        label: 'Address',
        propState: { template: 'address', legend: 'Mailing address', large: true, requiredNote: true },
    },
    { label: 'Name', propState: { template: 'name', legend: 'Name', large: true, requiredNote: false } },
];

function useFields() {
    const [values, setValues] = useState<Record<string, string | undefined>>({});
    return (name: string) => ({
        name,
        value: values[name] ?? '',
        onChange: (next?: string) => setValues((prev) => ({ ...prev, [name]: next })),
    });
}

function SignIn() {
    const field = useFields();
    return (
        <>
            <InputField autoComplete="email" label="Email address" required {...field('email')} />
            <PasswordField autoComplete="current-password" label="Password" required {...field('password')} />
            <Button label="Sign in" type="submit" />
        </>
    );
}

function Address() {
    const field = useFields();
    return (
        <>
            <InputField autoComplete="address-line1" label="Street address" required {...field('street')} />
            <InputField autoComplete="address-line2" label="Street address line 2" {...field('street2')} />
            <InputField autoComplete="address-level2" label="City" required {...field('city')} />
            <SelectField
                label="State, territory, or military post"
                native
                options={STATES}
                required
                {...field('state')}
            />
            <InputField
                autoComplete="postal-code"
                helperText={INPUT_MASKS.zip.example}
                label="ZIP code"
                mask="zip"
                required
                {...field('zip')}
            />
            <Button label="Save address" type="submit" />
        </>
    );
}

function Name() {
    const field = useFields();
    return (
        <>
            <InputField
                autoComplete="given-name"
                helperText="For example, Jose, Darren, or Mai"
                label="First or given name"
                {...field('given')}
            />
            <InputField autoComplete="additional-name" label="Middle name" {...field('middle')} />
            <InputField
                autoComplete="family-name"
                helperText="For example, Martinez Gonzalez, Gu, or Smith"
                label="Last or family name"
                {...field('family')}
            />
            <Button label="Continue" type="submit" />
        </>
    );
}

const TEMPLATES = { address: Address, name: Name, 'sign-in': SignIn };

export const FormExample: ComponentExample<FormExampleProps> = {
    containerStyle: { width: '100%', padding: '24px 0' },
    defaultState: presets[0].propState,
    presets,
    render: ({ props, Component, preset }) => {
        const { template = 'sign-in', ...formProps } = props;
        const Fields = TEMPLATES[template];
        // The demo's Component is Form; its props here are the form's plus the template.
        const FormComponent = Component as unknown as typeof Form;
        return (
            <FormComponent key={preset?.label} {...formProps} onSubmit={(event) => event.preventDefault()}>
                <Fields />
            </FormComponent>
        );
    },
};
