import './banner-alert.scss';
import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { SvgClose } from '@ptrn/icons/Close';
import { SvgError } from '@ptrn/icons/Error';
import { SvgInfo } from '@ptrn/icons/Info';
import { SvgWarning } from '@ptrn/icons/Warning';
import { Button } from '-/components/Button';
import { ElementProps, AlertVariant, CallToActionButton, alertVariant } from '-/types/common';

/** The alert types USWDS has: the four shared alert colors plus emergency. */
export type BannerAlertVariant = AlertVariant | 'emergency';

/** The ARIA role the alert takes. USWDS picks one per type; see `role`. */
export type BannerAlertRole = 'alert' | 'region' | 'status';

/**
 * The role USWDS recommends for each type: `alert` for messages that need attention now (error, emergency), `status`
 * for advisory ones (success), and a labelled `region` for information people should find without being interrupted
 * (informational, warning).
 */
export const BANNER_ALERT_ROLE: Record<Exclude<BannerAlertVariant, 'info'>, BannerAlertRole> = {
    emergency: 'alert',
    error: 'alert',
    informational: 'region',
    success: 'status',
    warning: 'region',
};

/** The word that names each type. It labels a region alert that has no header. */
export const BANNER_ALERT_TYPE_NAME: Record<Exclude<BannerAlertVariant, 'info'>, string> = {
    emergency: 'Emergency',
    error: 'Error',
    informational: 'Information',
    success: 'Success',
    warning: 'Warning',
};

export type BannerAlertProps = {
    /**
     * The alert type, which sets the color, the icon and the default role. `emergency` is for urgent, safety-critical
     * messages, as in USWDS. 'info' is the same as 'informational', the name USWDS, Tag and AvatarGroup use.
     *
     * @default informational
     */
    variant?: BannerAlertVariant;
    /**
     * A compact alert with less padding and a smaller icon, like USWDS's slim alert. Usually used without a header.
     *
     * @default false
     */
    slim?: boolean;
    /**
     * Hides the type icon, like USWDS's no-icon alert. The text then has to say what kind of message it is.
     *
     * @default false
     */
    noIcon?: boolean;
    /**
     * Renders the header as a heading of this level, so it takes its place in the page outline. Without it the header
     * is plain text.
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /**
     * The ARIA role. Leave it out to use the one USWDS recommends for the type: `alert` for error and emergency,
     * `status` for success, and a `region` labelled by the header for informational and warning.
     */
    role?: BannerAlertRole;
    /**
     * The function to call when the banner alert is closed. If not included, the close button is not shown.
     *
     * @type () => void
     */
    onClose?: () => void;
    /**
     * The header of the banner alert. Leave it out for a body-only alert, as USWDS's slim and no-heading alerts are.
     *
     * @example
     *     New features are available
     */
    header?: string;
    /**
     * The body of the banner alert.
     *
     * @example
     *     See what changed in the latest update.
     *
     * @type multiline
     * @required
     */
    body: string;
    /**
     * Leave it out, or pass an object with the required CallToActionButton properties.
     *
     * @type CallToActionButton
     */
    callToAction?: CallToActionButton;
    /**
     * Whether the alert is elevated. If true, a drop shadow is added.
     *
     * @default false
     */
    elevated?: boolean;
};

/**
 * A message that tells users something important about a status or the body content of a page. It is ptrn's version of
 * the USWDS alert: informational, success, warning, error and emergency types, a slim form, a form without the icon, a
 * body-only form, and a header that can be a real heading.
 *
 * @example
 *     import { BannerAlert } from '@ptrn/react/BannerAlert';
 *
 *     <div style={{ width: '100%', padding: '0 20px' }}>
 *         <BannerAlert
 *             elevated={true}
 *             variant="success"
 *             header="Your changes were saved"
 *             body="Everyone on the project can see them now."
 *             onClose={() => sendSnackbar('Alert closed')}
 *             callToAction={{
 *                 label: 'View changes',
 *                 onClick: () => action('View changes clicked'),
 *             }}
 *         />
 *     </div>;
 *
 * @exampleDescription This example shows an elevated success alert with a header, a body message, a close button and a call to action.
 *
 *
 *
 *
 * @uswds Alert
 * @name BannerAlert
 * @phase Stable
 */
export function BannerAlert({
    variant: variantProp = 'informational',
    onClose,
    header,
    callToAction,
    body,
    elevated = false,
    slim = false,
    noIcon = false,
    headingLevel,
    role,
}: ElementProps<BannerAlertProps, 'div'>) {
    const variant = alertVariant(variantProp);
    const resolvedRole = role || BANNER_ALERT_ROLE[variant] || 'region';
    const Heading = headingLevel ? (`h${headingLevel}` as const) : 'span';
    const close = typeof onClose === 'function' && (
        <Button icon={<SvgClose />} iconOnly label="Close" onClick={onClose} size="small" variant="tertiary" />
    );

    return (
        <div
            aria-label={resolvedRole === 'region' ? header || BANNER_ALERT_TYPE_NAME[variant] : undefined}
            data-elevated={elevated || undefined}
            data-no-icon={noIcon || undefined}
            data-ptrn="banner-alert"
            data-slim={slim || undefined}
            data-variant={variant}
            role={resolvedRole}
        >
            {!noIcon && (
                <div aria-hidden data-icon-bar>
                    {(variant === 'error' || variant === 'emergency') && <SvgError />}
                    {variant === 'informational' && <SvgInfo />}
                    {variant === 'success' && <SvgCheckCircle />}
                    {variant === 'warning' && <SvgWarning />}
                </div>
            )}
            <div data-content>
                {header && (
                    <div data-header>
                        <Heading data-heading>{header}</Heading>
                        {close}
                    </div>
                )}
                <div data-body>
                    <div data-body-row>
                        <span data-text>{body}</span>
                        {!header && close}
                    </div>
                    {callToAction?.label && callToAction?.onClick && (
                        <Button
                            label={callToAction.label}
                            onClick={callToAction.onClick}
                            size="small"
                            variant="tertiary"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
