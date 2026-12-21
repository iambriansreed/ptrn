import { SwitchProps } from '.';
import { ComponentExample } from '-/utils/demo';

export const SwitchExample: ComponentExample<SwitchProps> = {
    defaultState: {
        'aria-label': 'Dark mode',
    },
    render: ({ props, Component }) => <Component {...props} />,
};
