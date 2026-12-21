import { Field } from '-/components/Field';
import { Input } from '-/components/Input';
import { INPUT_MASKS, InputMaskProps } from '-/components/InputMask';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<InputMaskProps>[] = [
    { label: 'Phone', propState: { mask: 'phone', value: '' } },
    { label: 'SSN', propState: { mask: 'ssn', value: '' } },
    { label: 'ZIP code', propState: { mask: 'zip', value: '' } },
    { label: 'Alphanumeric', propState: { mask: 'alphanumeric', value: '' } },
    { label: 'Card', propState: { mask: 'card', value: '' } },
];

const LABELS: Record<string, string> = {
    phone: 'US telephone number',
    ssn: 'Social Security number',
    zip: 'ZIP code',
    alphanumeric: 'Alphanumeric',
    card: 'Card number',
};

export const InputMaskExample: ComponentExample<InputMaskProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: { mask: 'ssn', value: '' },
    presets,
    render: ({ props, setState }) => {
        const preset = typeof props.mask === 'string' ? props.mask : 'ssn';
        const id = `input-mask-${preset}`;
        return (
            <Field controlId={id} helperText={INPUT_MASKS[preset].example} label={LABELS[preset]}>
                <Input
                    id={id}
                    mask={props.mask}
                    name={preset}
                    onChange={(value) => setState({ value })}
                    value={props.value}
                />
            </Field>
        );
    },
};
