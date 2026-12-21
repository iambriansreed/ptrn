import { ComponentExample } from '-/utils/demo';

export const RadioExample: ComponentExample = {
    defaultState: {
        'aria-label': 'Option 1',
    },
    render: ({ props, Component, id }) => <Component {...props} name={`radio-${id}`} />,
};
