import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'BannerAlert',
    summary:
        'A page-level message about a status or the content below it, with an optional action and a way to close it. The USWDS alert: informational, success, warning, error and emergency, standard or slim, with or without an icon or header.',
    anatomy: [
        {
            part: 'alert',
            role: 'alert, status or region',
            description:
                'A full-width block in one of the five alert colors, elevated when asked. Emergency is filled with its color and white text.',
        },
        { part: 'icon bar', description: 'The icon for the variant, decorative; left out with noIcon.' },
        {
            part: 'header',
            description:
                'The header text, a heading when headingLevel is set, with the close button beside it. Optional; without it the close button sits beside the body.',
        },
        {
            part: 'close button',
            role: 'button',
            description: 'A small icon-only button named "Close"; only rendered when onClose is given.',
        },
        { part: 'body', description: 'The body text.' },
        {
            part: 'call to action',
            role: 'button',
            description:
                'A small tertiary button named by callToAction.label; only rendered with a label and an onClick.',
        },
    ],
    keyboard: [{ keys: ['Enter', 'Space'], description: 'On the close or call-to-action button, activate it.' }],
    accessibility: {
        roles: 'The role follows USWDS: alert for error and emergency, which are announced when they appear; status for success; and a region labelled by the header (or the type name, such as "Warning") for informational and warning, so it shows in the landmarks list without interrupting. role overrides it. Render alert and status in response to something, not on every page load. The variant icon is aria-hidden.',
        labels: 'The header and body are the content. Without the icon, start the text with a word that names the type, as USWDS asks. The close button is named "Close" and the call to action by its label. Color never carries meaning the text does not.',
        focus: 'Nothing is focused when the alert appears; the buttons sit in the tab order where the alert sits.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'renders-content', description: 'The header and body render inside an alert.' },
        {
            id: 'variant',
            description: 'variant is reflected as an attribute and picks the icon; informational is the default.',
        },
        {
            id: 'close-button',
            description: 'With onClose, a button named "Close" calls it; without onClose there is none.',
        },
        {
            id: 'call-to-action',
            description: 'callToAction renders a button with its label that calls its onClick; it needs both.',
        },
        { id: 'elevated', description: 'elevated is reflected as an attribute.' },
        {
            id: 'role',
            description:
                'The role defaults per variant (alert for error and emergency, status for success, a labelled region otherwise) and role overrides it.',
        },
        { id: 'slim', description: 'slim is reflected as an attribute.' },
        { id: 'no-icon', description: 'noIcon leaves out the icon bar.' },
        {
            id: 'heading-level',
            description:
                'headingLevel renders the header as a heading of that level; without it the header is not a heading.',
        },
        {
            id: 'no-header',
            description: 'Without a header there is no header row, and the close button still renders beside the body.',
        },
        { id: 'icon-decorative', description: 'The icon bar is aria-hidden.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core.' },
    ],
};
