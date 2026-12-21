import '@ptrn/web/BannerAlert';
import { BannerAlertProps } from '@ptrn/react/BannerAlert';
import { ComponentType, useEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnBannerAlert = 'ptrn-banner-alert' as unknown as ComponentType<any>;

/** The call to action shows only with a label and an onClick, as in React. The demo state may hold either one alone. */
const actionLabel = ({ callToAction }: Partial<BannerAlertProps>) =>
    callToAction?.label && typeof callToAction.onClick === 'function' ? callToAction.label : undefined;

/**
 * The React demo state rendered as the element. An empty header gives the body-only alert, as in React, and `onClose`
 * and `callToAction.onClick` listen for the element's events.
 */
function BannerAlertWc(props: Partial<BannerAlertProps>) {
    const { body, callToAction, elevated, header, headingLevel, noIcon, onClose, role, slim, variant } = props;
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const close = () => onClose?.();
        const action = () => callToAction?.onClick?.();
        element.addEventListener('ptrn-close', close);
        element.addEventListener('ptrn-action', action);
        return () => {
            element.removeEventListener('ptrn-close', close);
            element.removeEventListener('ptrn-action', action);
        };
    }, [onClose, callToAction]);

    return (
        <PtrnBannerAlert
            action-label={actionLabel(props)}
            alert-role={role}
            body={body}
            closable={flag(typeof onClose === 'function')}
            elevated={flag(elevated)}
            header={header}
            heading-level={headingLevel}
            no-icon={flag(noIcon)}
            ref={ref}
            slim={flag(slim)}
            variant={variant}
        />
    );
}

/** The markup a Web Component user writes for the current demo state. */
function bannerAlertToHtml(props: Partial<BannerAlertProps>) {
    const attributes = attrs({
        variant: props.variant,
        header: props.header,
        'heading-level': props.headingLevel,
        body: props.body,
        elevated: !!props.elevated,
        slim: !!props.slim,
        'no-icon': !!props.noIcon,
        'alert-role': props.role,
        closable: typeof props.onClose === 'function',
        'action-label': actionLabel(props),
    });
    return `<ptrn-banner-alert${attributes}></ptrn-banner-alert>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-banner-alert
    variant="success"
    header="Your changes were saved"
    elevated
    closable
    action-label="View changes"
>
    Everyone on the project can see them now.
</ptrn-banner-alert>`;

export const bannerAlertWc: WebComponentDemo = {
    tag: 'ptrn-banner-alert',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. `closable` shows the Close button, which fires `ptrn-close` (remove the alert in the listener), and `action-label` shows a button that fires `ptrn-action`.',
    Wrapper: BannerAlertWc,
    toHtml: (props) => bannerAlertToHtml(props as Partial<BannerAlertProps>),
};
