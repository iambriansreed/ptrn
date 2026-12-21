import { useState } from 'react';
import { DatePickerRange, DatePickerRangeProps, EMPTY_DATE_PICKER_RANGE } from '.';
import { ComponentExample } from '-/utils/demo';

export const DatePickerRangeExample: ComponentExample<DatePickerRangeProps> = {
    containerStyle: { width: 320 },
    defaultState: {
        'aria-label': 'Event dates',
        name: 'event',
        value: { start: '03/10/2026', end: '03/14/2026' },
    },
    render: ({ props, setState }) => <DatePickerRange {...props} onChange={(value) => setState({ value })} />,
    presets: [
        {
            label: 'Event dates',
            propState: {
                'aria-label': 'Event dates',
                name: 'event',
                startLabel: 'Event start date',
                endLabel: 'Event end date',
                value: { start: '03/10/2026', end: '03/14/2026' },
            },
        },
        {
            label: 'Leave request',
            propState: {
                'aria-label': 'Leave request',
                name: 'leave',
                startLabel: 'First day of leave',
                endLabel: 'Last day of leave',
                minDate: '01/05/2026',
                maxDate: '12/31/2026',
                value: EMPTY_DATE_PICKER_RANGE,
            },
        },
    ],
    variants: false,
};

export const Usage = () => {
    const [value, setValue] = useState({ start: '', end: '' });

    return (
        <div style={{ width: 320 }}>
            <DatePickerRange aria-label="Event dates" id="event-dates" name="event" onChange={setValue} value={value} />
        </div>
    );
};
