import { useState } from 'react';
import { DatePicker, DatePickerProps } from '.';
import { Field } from '-/components/Field';
import { ComponentExample } from '-/utils/demo';

export const DatePickerExample: ComponentExample<DatePickerProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: {
        value: '01/21/2026',
        'aria-label': 'Select date',
    },
    disableProps: [],

    variants: false,
};

export const Usage = () => {
    const [fieldDate, setFieldDate] = useState<string>();

    return (
        <div style={{ width: 320 }}>
            <Field
                controlId="date1"
                helperText="Type the date as mm/dd/yyyy, or pick it from the calendar."
                label="Date"
            >
                <DatePicker id="date1" name="date1" onChange={setFieldDate} required value={fieldDate} />
            </Field>
        </div>
    );
};
