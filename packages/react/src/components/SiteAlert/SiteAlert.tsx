import './site-alert.scss';
import { SvgError } from '@ptrn/icons/Error';
import { SvgInfo } from '@ptrn/icons/Info';
import { ReactNode } from 'react';
import { ElementProps, alertVariant } from '-/types/common';

/** The two site alert types USWDS has. */
/** 'info' is the same as 'informational'. */
export type SiteAlertVariant = 'emergency' | 'info' | 'informational';

export type SiteAlertProps = {
    /**
     * The alert type. `informational` is for site-wide news; `emergency` is for urgent, safety-critical messages and is
     * filled with the emergency color.
     *
     * @default informational
     */
    variant?: SiteAlertVariant;
    /**
     * The header. Leave it out for a body-only alert, as USWDS's site alert without a heading is.
     *
     * @example
     *     Short alert message
     */
    header?: string;
    /**
     * The message. Content in children takes its place, for a message with links or a list.
     *
     * @example
     *     Additional context and followup information including a link.
     *
     * @type multiline
     */
    body?: string;
    /** Content that takes the place of body, such as text with links or a list of messages. */
    children?: ReactNode;
    /**
     * Renders the header as a heading of this level, so it takes its place in the page outline. Without it the header
     * is plain text.
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /**
     * A compact strip with less padding and a smaller icon, like USWDS's slim site alert.
     *
     * @default false
     */
    slim?: boolean;
    /**
     * Hides the type icon. The text then has to say what kind of message it is.
     *
     * @default false
     */
    noIcon?: boolean;
    /**
     * The accessible name of the landmark, so the alert shows in the landmarks list.
     *
     * @default Site alert
     */
    label?: string;
    /**
     * A live role for an alert that appears or changes while the page is open: `alert` for one that needs attention
     * now, `status` for an advisory one. Leave it out for an alert that is there when the page loads.
     */
    role?: 'alert' | 'status';
};

/**
 * A full-width strip at the very top of the page, above the header, for news that applies to the whole site: an outage,
 * a deadline, an office closure. It is the USWDS site alert: informational or emergency, standard or slim, with or
 * without a header or icon. For a message about one page or task, use a BannerAlert instead.
 *
 * @example
 *     import { SiteAlert } from '@ptrn/react/SiteAlert';
 *
 *     <SiteAlert
 *         variant="emergency"
 *         header="Emergency alert message"
 *         body="Additional context and followup information."
 *         headingLevel={2}
 *     />;
 *
 * @exampleDescription An emergency site alert with a header, rendered as a level 2 heading.
 * @uswds Site alert
 * @name SiteAlert
 * @phase Stable
 */
export function SiteAlert({
    variant: variantProp = 'informational',
    header,
    body,
    children,
    headingLevel,
    slim = false,
    noIcon = false,
    label = 'Site alert',
    role,
    ...rest
}: ElementProps<SiteAlertProps, 'section'>) {
    const variant = alertVariant(variantProp);
    const Heading = headingLevel ? (`h${headingLevel}` as const) : 'span';
    return (
        <section
            {...rest}
            aria-label={label}
            data-no-icon={noIcon || undefined}
            data-ptrn="site-alert"
            data-slim={slim || undefined}
            data-variant={variant}
            role={role}
        >
            <div data-container>
                {!noIcon && (
                    <span aria-hidden data-icon>
                        {variant === 'emergency' ? <SvgError /> : <SvgInfo />}
                    </span>
                )}
                <div data-content>
                    {header && <Heading data-heading>{header}</Heading>}
                    <div data-text>{children ?? body}</div>
                </div>
            </div>
        </section>
    );
}
