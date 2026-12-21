import { RatingProps } from './Rating';
import { ComponentExampleFn, Preset } from '-/utils/demo';

export const presets: Preset<RatingProps>[] = [
    {
        label: 'Read only, no value',
        propState: {
            onChange: undefined,
            value: undefined,
        },
    },
    {
        label: 'Read only',
        propState: {
            onChange: undefined,
            value: 4.5,
        },
        designPattern: 'A read-only rating on a scale of 1 to 5.',
    },
    {
        label: 'Interactive',
        propState: {
            onChange: () => {},
        },
        designPattern: 'An interactive control that lets customers rate an experience or product on a scale of 1 to 5.',
    },
];

export const RatingExample: ComponentExampleFn<RatingProps> = () => {
    return {
        render: ({ props, Component }) => {
            return <Component {...props} />;
        },
        presets,
    };
};
