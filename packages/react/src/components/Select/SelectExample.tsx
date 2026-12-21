/* eslint-disable react/no-multi-comp */
import { useState } from 'react';
import { Select, SelectProps } from '.';
import { Avatar } from '-/components/Avatar';
import { Field } from '-/components/Field';
import { Tag } from '-/components/Tag';
import { Txt } from '-/components/Txt';
import { ComponentExample, Preset } from '-/utils/demo';

const TrailingPrice = ({ price }: { price: number }) => (
    <Txt>{`${new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(price / 100)}`}</Txt>
);
const DEFAULT_OPTIONS = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3' },
    { value: '4', label: 'Option 4' },
    { value: '5', label: 'Option 5' },
    { value: '6', label: 'Option 6' },
    { value: '7', label: 'Option 7' },
    { value: '8', label: 'Option 8' },
    { value: '9', label: 'Option 9' },
    { value: '10', label: 'Option 10' },
];

export const presets: Preset<SelectProps>[] = [
    {
        label: 'Simple',
        propState: {
            options: DEFAULT_OPTIONS,
            name: 'demo-select',
            value: '',
            menuWidth: '',
            native: false,
        },
    },
    {
        label: 'Native',
        propState: {
            options: [
                { value: 'al', label: 'Alabama' },
                { value: 'ak', label: 'Alaska' },
                { value: 'az', label: 'Arizona' },
                { value: 'ar', label: 'Arkansas' },
                { value: 'ca', label: 'California' },
                { value: 'co', label: 'Colorado' },
            ],
            name: 'demo-select-native',
            value: '',
            menuWidth: '',
            native: true,
        },
    },
    {
        label: 'Subtext',
        propState: {
            options: [
                { value: 'economy', label: 'Economy', subText: '7 to 10 business days' },
                { value: 'standard', label: 'Standard', subText: '3 to 5 business days' },
                { value: 'express', label: 'Express', subText: 'Next business day' },
                { value: 'same-day', label: 'Same day', subText: 'Order by noon for delivery today' },
            ],
            name: 'demo-select-long',
            value: '',
            menuWidth: '600px',
        },
    },
    {
        label: 'Long text',
        propState: {
            options: [
                { value: '1', label: 'This is a very long option that should truncate' },
                { value: '2', label: 'This is another long option that should truncate' },
                { value: '3', label: 'Short option' },
                { value: '4', label: 'Another short option' },
            ],
            name: 'demo-select-long',
            value: '',
            menuWidth: '',
            native: false,
        },
    },
    {
        label: 'Trailing tags',
        propState: {
            options: [
                //
                { value: 'basic', label: 'Basic' },
                {
                    value: 'standard',
                    label: 'Standard',
                    trailing: <Tag color="info" label="Recommended" size="x-small" />,
                },
                {
                    value: 'premium',
                    label: 'Premium',
                    trailing: <Tag color="success" label="Best value" size="x-small" />,
                },
                { value: 'enterprise', label: 'Enterprise' },
            ],
            name: 'demo-select-tags',
            value: 'standard',
            menuWidth: '',
            native: false,
        },
    },
    {
        label: 'Trailing text',
        propState: {
            options: [
                {
                    value: '1',
                    label: 'Option 1',
                    trailing: <TrailingPrice price={400} />,
                },
                { value: '2', label: 'Option 2', trailing: <TrailingPrice price={1000} /> },
                { value: '3', label: 'Option 3', trailing: <TrailingPrice price={1600} /> },
                { value: '4', label: 'Option 4', trailing: <TrailingPrice price={2000} /> },
            ],
            name: 'demo-select-trailing',
            value: '',
            menuWidth: '',
            native: false,
        },
    },
    {
        label: 'Leading avatar',
        propState: {
            options: [
                //
                {
                    value: 'maya-patel',
                    label: 'Maya Patel',
                    leading: <Avatar name="Maya Patel" size="small" />,
                },
                {
                    value: 'marcus-bell',
                    label: 'Marcus Bell',
                    leading: <Avatar name="Marcus Bell" size="small" />,
                },
                {
                    value: 'sofia-martinez',
                    label: 'Sofia Martinez',
                    leading: <Avatar name="Sofia Martinez" size="small" />,
                },
                {
                    value: 'daniel-okafor',
                    label: 'Daniel Okafor',
                    leading: <Avatar name="Daniel Okafor" size="small" />,
                },
            ],
            name: 'demo-select-avatar',
            value: '',
            menuWidth: '',
            native: false,
        },
    },
];

export const SelectExample: ComponentExample<SelectProps> = {
    defaultState: {
        options: DEFAULT_OPTIONS,
        scrollLimit: 5,
        value: '',
        'aria-label': 'Choose an option',
    },
    render: ({ props, Component, preset }) => <Component key={preset?.label} {...props} />,
    presets,
    containerStyle: { width: 320, padding: 0 },
};

export const Usage = () => {
    const OPTIONS = [
        { id: '1', label: 'Option 1', value: '1' },
        { id: '2', label: 'Option 2', value: '2' },
        { id: '3', label: 'Option 3', value: '3' },
        { id: '4', label: 'Option 4', value: '4' },
        { id: '5', label: 'Option 5', value: '5' },
        { id: '6', label: 'Option 6', value: '6' },
    ];

    const [selected, setSelected] = useState<string | undefined>(undefined);

    return (
        <div style={{ width: 320 }}>
            <Field controlId="example-select" helperText="You can change this later." label="Select an option">
                <Select
                    id="example-select"
                    name="example-select"
                    onChange={setSelected}
                    options={OPTIONS}
                    placeholder="Select an option"
                    scrollLimit={5}
                    size="medium"
                    value={selected}
                />
            </Field>
        </div>
    );
};
