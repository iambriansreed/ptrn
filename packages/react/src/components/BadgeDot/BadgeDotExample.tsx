import { BadgeDotProps } from '.';
import { Avatar } from '-/components/Avatar';
import { Button } from '-/components/Button';
import { ComponentExample } from '-/utils/demo';

export const BadgeDotExample: ComponentExample<BadgeDotProps> = {
    defaultState: {},
    disableProps: [],
    render: ({ props, Component }) => {
        return (
            <Component {...props}>
                {props.outline === true ? (
                    <Button label="Button" size="large" />
                ) : (
                    <Avatar image="/avatar-01.png" name="Maya Patel" />
                )}
            </Component>
        );
    },
    sections: [],
    variants: {
        outline: { size: { options: [6, 8, 10, 12] } },
    },
};
