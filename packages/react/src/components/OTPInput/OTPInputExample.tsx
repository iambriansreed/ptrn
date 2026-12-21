import { OTPInputProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<OTPInputProps>[] = [
    {
        label: '4 characters',
        propState: {
            defaultValue: '',
            length: 4,
            name: 'verification-code',
        },
    },
    {
        label: '6 characters',
        propState: {
            defaultValue: '',
            length: 6,
            name: 'verification-code',
        },
    },
];

export const OTPInputExample: ComponentExample<OTPInputProps> = {
    defaultState: {
        defaultValue: '',
        length: 6,
        name: 'verification-code',
        alphanumeric: false,
    },
    disableProps: [],
    presets,
    render: ({ props, Component }) => <Component {...props} />,
    sections: [],
};
