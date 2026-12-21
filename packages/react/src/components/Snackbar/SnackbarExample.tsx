import { IconName } from '@ptrn/icons';
import { SvgIcon } from '@ptrn/icons/SvgIcon';
import { clearSnackbar, sendSnackbar } from './Manager';
import { Snackbar, SnackbarProps } from './Snackbar';
import { Button } from '-/components/Button';
import { ComponentExample } from '-/utils/demo';

export const SnackbarExample: ComponentExample<SnackbarProps> = {
    defaultState: {},
    disableProps: [],
    presets: [],
    render: ({ props, setState }) => {
        return (
            <>
                <Snackbar {...props} onClose={() => setState({ open: false })} />
                <Button
                    label="Launch inline snackbar"
                    onClick={() => setState({ open: true })}
                    size="medium"
                    title="Snackbar"
                />
                <br />
                <Button
                    label="Launch managed snackbar"
                    onClick={() =>
                        sendSnackbar({
                            ...props,
                            text: `Managed: ${props.text}`,
                            icon:
                                'icon:icon-name' in props ? (
                                    <SvgIcon name={props['icon:icon-name'] as IconName} />
                                ) : undefined,
                        })
                    }
                />
                <br />
                <Button label="Clear managed snackbar" onClick={() => clearSnackbar()} />
            </>
        );
    },
    sections: [],
    variants: false,
};
