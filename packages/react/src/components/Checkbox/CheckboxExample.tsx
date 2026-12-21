import { CheckboxProps } from '.';
import { ComponentExample } from '-/utils/demo';

export const CheckboxExample: ComponentExample<CheckboxProps> = {
    defaultState: {
        'aria-label': 'I accept the terms',
    },
    render: ({ props, Component }) => <Component {...props} />,
};
