import './inline-alert.scss';
import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { SvgError } from '@ptrn/icons/Error';
import { SvgInfo } from '@ptrn/icons/Info';
import { ReactNode } from 'react';
import { SvgWarningTwoTone } from './SvgWarningTwoTone';
import { Txt } from '-/components/Txt';
import { AlertVariant, CommonProps, alertVariant } from '-/types/common';

export type InlineAlertProps = CommonProps<'owner'> & {
    /**
     * The content of the inline alert.
     *
     * @type multiline
     * @required
     */
    label: string;
    /**
     * The color variant of the inline alert.
     *
     * @default informational
     */
    variant?: AlertVariant;
    /** The id of the inline alert. */
    id?: string;
};

/**
 * Inline alerts give short, contextual feedback messages for typical user actions.
 *
 * @example
 *     import { InlineAlert } from '@ptrn/react/InlineAlert';
 *
 *     <InlineAlert label="Changes may take a few minutes to appear." variant="informational" />;
 *
 * @uswds Alert
 * @name InlineAlert
 * @phase Stable
 */
export function InlineAlert({ label, variant: variantProp = 'informational', id, owner }: InlineAlertProps) {
    const variant = alertVariant(variantProp);
    return (
        <div data-ptrn="inline-alert" data-ptrn-owner={owner || undefined} data-variant={variant} id={id} role="alert">
            {VARIANT_ICON[variant]}
            <Txt variant="body-small">{label}</Txt>
        </div>
    );
}

const VARIANT_ICON: Record<Exclude<AlertVariant, 'info'>, ReactNode> = {
    error: <SvgError aria-hidden />,
    informational: <SvgInfo aria-hidden />,
    success: <SvgCheckCircle aria-hidden />,
    warning: <SvgWarningTwoTone aria-hidden />,
};
