import { TooltipProps } from './Tooltip';
import { Button } from '-/components/Button';
import { ComponentExample } from '-/utils/demo';

export const TooltipExample: ComponentExample<TooltipProps> = {
    defaultState: {
        children: (triggerProps) => <Button {...triggerProps} label="Hover me" variant="secondary" />,
    },
    presets: [
        {
            label: 'Long label tooltip',
            propState: {
                label: 'This is a longer tooltip label to demonstrate how the tooltip handles more content.',
                placement: 'top',
                children: (triggerProps) => <Button {...triggerProps} label="Long tooltip label" variant="secondary" />,
            },
        },
        {
            label: 'No label',
            propState: {
                label: '',
                placement: 'top',
                children: (triggerProps) => <Button {...triggerProps} label="No label" variant="secondary" />,
            },
        },
    ],
    render: ({ props, Component }) => {
        return (
            <Component {...props}>
                {props.children || (() => <Button label="No hover" variant="secondary" />)}
            </Component>
        );
    },
};
