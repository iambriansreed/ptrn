import { useState } from 'react';
import { DateMemorableProps, EMPTY_DATE_MEMORABLE, dateMemorableToDate } from '.';
import { DateMemorableField } from '-/components/DateMemorableField';
import { ComponentExample } from '-/utils/demo';

type DateMemorableExampleProps = DateMemorableProps & { label: string; helperText?: string; errorMessage?: string };

export const DateMemorableExample: ComponentExample<DateMemorableExampleProps> = {
    defaultState: {
        label: 'Date of birth',
        helperText: 'For example: January 19 2000',
        name: 'birthday',
        value: EMPTY_DATE_MEMORABLE,
    },
    render: ({ props, setState }) => (
        <DateMemorableField
            {...props}
            errorMessage={
                props.errorMessage ??
                (props.value?.year?.length === 4 &&
                props.value.month &&
                props.value.day &&
                !dateMemorableToDate(props.value)
                    ? 'Enter a real date, such as January 19 2000.'
                    : undefined)
            }
            onChange={(value) => setState({ value })}
        />
    ),
    presets: [
        {
            label: 'Date of birth',
            propState: {
                label: 'Date of birth',
                name: 'birthday',
                helperText: 'For example: January 19 2000',
                value: EMPTY_DATE_MEMORABLE,
            },
        },
        {
            label: 'Not a real day',
            propState: {
                label: 'Passport issue date',
                name: 'passport-issued',
                helperText: 'As printed on page 2 of your passport.',
                value: { month: '02', day: '30', year: '2019' },
            },
        },
    ],
    variants: false,
};

export const Usage = () => {
    const [value, setValue] = useState({ month: '', day: '', year: '' });

    return (
        <DateMemorableField
            helperText="For example: January 19 2000"
            label="Date of birth"
            name="birthday"
            onChange={setValue}
            value={value}
        />
    );
};
