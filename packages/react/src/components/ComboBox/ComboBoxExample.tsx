import { ComboBoxOption, ComboBoxProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const FRUITS: ComboBoxOption[] = [
    'Apple',
    'Apricot',
    'Avocado',
    'Banana',
    'Blackberry',
    'Blueberry',
    'Cantaloupe',
    'Cherry',
    'Cranberry',
    'Date',
    'Fig',
    'Grape',
    'Grapefruit',
    'Kiwi',
    'Lemon',
    'Lime',
    'Mango',
    'Nectarine',
    'Orange',
    'Papaya',
    'Peach',
    'Pear',
    'Pineapple',
    'Plum',
    'Raspberry',
    'Strawberry',
    'Watermelon',
].map((label) => ({ label, value: label.toLowerCase() }));

export const presets: Preset<ComboBoxProps>[] = [
    {
        label: 'Default',
        propState: { 'aria-label': 'Select a fruit', name: 'fruit', options: FRUITS, value: undefined },
    },
    {
        label: 'Default value',
        propState: { 'aria-label': 'Select a fruit', name: 'fruit', options: FRUITS, value: 'blackberry' },
    },
    {
        label: 'Disable filtering',
        propState: {
            'aria-label': 'Select a fruit',
            name: 'fruit',
            options: FRUITS,
            value: undefined,
            disableFiltering: true,
        },
    },
    {
        label: 'Placeholder',
        propState: {
            'aria-label': 'Select a fruit',
            name: 'fruit',
            options: FRUITS,
            value: undefined,
            placeholder: 'Type to search',
        },
    },
];

export const ComboBoxExample: ComponentExample<ComboBoxProps> = {
    containerStyle: { width: 320, padding: 0 },
    defaultState: presets[0].propState,
    presets,
    render: ({ props, Component, setState, preset }) => (
        <Component key={preset?.label} {...props} onChange={(value) => setState({ value })} />
    ),
};
