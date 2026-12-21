import '@ptrn/web/ProgressCircle';
import { ProgressCircleProps } from '@ptrn/react/ProgressCircle';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnProgressCircle = 'ptrn-progress-circle' as unknown as ComponentType<any>;

/** The demo state as attributes, in the order the markup shows them; defaults are left out. */
const attributes = ({ label, size, labelPosition }: Partial<ProgressCircleProps>) => ({
    label: label || undefined,
    size: size && size !== 'medium' ? size : undefined,
    'label-position': labelPosition || undefined,
});

/** The React demo state (the props table) rendered as the element. */
function ProgressCircleWc(props: Partial<ProgressCircleProps>) {
    return <PtrnProgressCircle {...attributes(props)} />;
}

/** The markup a Web Component user writes for the current demo state. */
function progressCircleToHtml(props: Partial<ProgressCircleProps>) {
    const attrs = Object.entries(attributes(props))
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}="${String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`);
    return `<ptrn-progress-circle${attrs.map((attr) => ` ${attr}`).join('')}></ptrn-progress-circle>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<!-- Mark the region it stands in for as busy while it shows. -->
<section aria-busy="true">
    <ptrn-progress-circle label="Loading results"></ptrn-progress-circle>
</section>`;

export const progressCircleWc: WebComponentDemo = {
    tag: 'ptrn-progress-circle',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: ProgressCircleWc,
    toHtml: progressCircleToHtml,
};
