import { useState } from 'react';
import { TimePicker, TimePickerProps } from './TimePicker';
import { Field } from '-/components/Field';
import { ComponentExample } from '-/utils/demo';

export const TimePickerExample: ComponentExample<TimePickerProps> = {
    variants: false,
    defaultState: {
        'aria-label': 'Time',
    },
    render: ({ props, Component }) => <Component {...props} />,
    containerStyle: { width: 320, padding: 0 },
};

export const Usage = () => {
    const [value, onChange] = useState<string | undefined>('');

    return (
        <div style={{ width: 320 }}>
            <Field controlId="destination-time" helperText="Times are in your local time zone." label="Time">
                <TimePicker id="destination-time" name="time" onChange={onChange} value={value} />
            </Field>
        </div>
    );
};
