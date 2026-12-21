import { useState } from 'react';
import { InputPhone, InputPhoneProps } from '.';
import { Field } from '-/components/Field';
import { Preset, ComponentExample } from '-/utils/demo';

export const presets: Preset<InputPhoneProps>[] = [];

export const InputPhoneExample: ComponentExample<InputPhoneProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: {
        'aria-label': 'Phone number',
    },
    render: ({ props, Component }) => <Component {...props} />,
    variants: true,
};

export const Usage = () => {
    const [value, onChange] = useState<string | undefined>();

    return (
        <div style={{ width: 320 }}>
            <Field controlId="example-input-phone" helperText="Include the area code." label="Phone number">
                <InputPhone
                    id="example-input-phone"
                    initialCountryCode="US"
                    name="example-name"
                    onChange={onChange}
                    value={value}
                />
            </Field>
        </div>
    );
};
