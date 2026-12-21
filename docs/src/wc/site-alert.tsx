import '@ptrn/web/SiteAlert';
import { SiteAlertProps } from '@ptrn/react/SiteAlert';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnSiteAlert = 'ptrn-site-alert' as unknown as ComponentType<any>;

const FALLBACK_BODY = 'Online services will be unavailable on Saturday from 1:00 to 5:00 a.m. ET.';

/** The React demo state rendered as the element. Children (the list preset) go to the default slot. */
function SiteAlertWc(props: Partial<SiteAlertProps>) {
    const { body, children, header, headingLevel, label, noIcon, role, slim, variant } = props;
    return (
        <PtrnSiteAlert
            alert-role={role}
            body={body || FALLBACK_BODY}
            header={header}
            heading-level={headingLevel}
            label={label}
            no-icon={flag(noIcon)}
            slim={flag(slim)}
            variant={variant}
        >
            {children}
        </PtrnSiteAlert>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function siteAlertToHtml(props: Partial<SiteAlertProps>) {
    const attributes = attrs({
        variant: props.variant,
        header: props.header,
        'heading-level': props.headingLevel,
        body: props.children ? undefined : props.body || FALLBACK_BODY,
        slim: !!props.slim,
        'no-icon': !!props.noIcon,
        label: props.label,
        'alert-role': props.role,
    });
    return `<ptrn-site-alert${attributes}></ptrn-site-alert>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-site-alert variant="emergency" header="Office closures" heading-level="2">
    All field offices are closed today because of severe weather.
</ptrn-site-alert>`;

export const siteAlertWc: WebComponentDemo = {
    tag: 'ptrn-site-alert',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page. Put it first in the body, above the header. Content in the element takes the place of `body`, for a message with links or a list.',
    Wrapper: SiteAlertWc,
    toHtml: (props) => siteAlertToHtml(props as Partial<SiteAlertProps>),
};
