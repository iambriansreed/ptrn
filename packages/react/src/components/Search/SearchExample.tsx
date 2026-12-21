import { SearchProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

const DESSERTS = [
    { label: 'Apple pie' },
    { label: 'Banana split' },
    { label: 'Cherry tart' },
    { label: 'Dragonfruit sorbet' },
    { label: 'Elderberry jam' },
    { label: 'Fig crumble' },
];

// The three USWDS sizes (big, default, small) and the live results ptrn adds.
export const presets: Preset<SearchProps>[] = [
    {
        label: 'Default',
        propState: {
            name: 'search',
            value: '',
            placeholder: '',
            size: 'medium',
            items: undefined,
            hideSubmitButton: false,
        },
    },
    {
        label: 'Big',
        propState: {
            name: 'search',
            value: '',
            placeholder: '',
            size: 'large',
            items: undefined,
            hideSubmitButton: false,
        },
    },
    {
        label: 'Small',
        propState: {
            name: 'search',
            value: '',
            placeholder: '',
            size: 'small',
            items: undefined,
            hideSubmitButton: false,
        },
    },
    {
        label: 'Live results',
        propState: {
            name: 'search',
            value: '',
            placeholder: '',
            size: 'medium',
            items: DESSERTS,
            hideSubmitButton: true,
        },
    },
];

export const SearchExample: ComponentExample<SearchProps> = {
    containerStyle: { width: 400, maxWidth: '100%', padding: 0 },
    defaultState: {
        'aria-label': 'Search',
        placeholder: '',
    },
    presets,
    render: ({ props, Component, id }) => {
        return <Component {...props} id={`search-${id}`} />;
    },
};
