import '@ptrn/web/StepIndicator';
import { StepIndicatorProps } from '@ptrn/react/StepIndicator';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnStepIndicator = 'ptrn-step-indicator' as unknown as ComponentType<any>;
const PtrnStepIndicatorItem = 'ptrn-step-indicator-item' as unknown as ComponentType<any>;

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const attributes = ({
    currentStep,
    heading,
    headingLevel,
    labels,
    counters,
    centered,
}: Partial<StepIndicatorProps>) => ({
    'current-step': currentStep !== undefined ? String(currentStep) : undefined,
    heading: typeof heading === 'string' && heading ? heading : undefined,
    'heading-level': headingLevel && headingLevel !== 2 ? String(headingLevel) : undefined,
    'no-labels': labels === false ? '' : undefined,
    counters: counters && counters !== 'none' ? counters : undefined,
    centered: centered ? '' : undefined,
});

const toAttrs = (attrs: Record<string, string | undefined>) =>
    Object.entries(attrs)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${escape(value!)}"`))
        .join('');

/** The React demo state (the props table) rendered as the elements. */
function StepIndicatorWc({ steps = [], ...props }: Partial<StepIndicatorProps>) {
    return (
        <PtrnStepIndicator {...attributes(props)}>
            {steps.map((step, index) => (
                <PtrnStepIndicatorItem key={index} label={step} />
            ))}
        </PtrnStepIndicator>
    );
}

/** The HTML a Web Component user writes for the current demo state. */
function stepIndicatorToHtml({ steps = [], ...props }: Partial<StepIndicatorProps>) {
    const children = steps
        .map((step) => `    <ptrn-step-indicator-item label="${escape(step)}"></ptrn-step-indicator-item>`)
        .join('\n');
    return `<ptrn-step-indicator${toAttrs(attributes(props))}>\n${children}\n</ptrn-step-indicator>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-step-indicator current-step="3">
    <ptrn-step-indicator-item label="Personal information"></ptrn-step-indicator-item>
    <ptrn-step-indicator-item label="Household status"></ptrn-step-indicator-item>
    <ptrn-step-indicator-item label="Supporting documents"></ptrn-step-indicator-item>
    <ptrn-step-indicator-item label="Signature"></ptrn-step-indicator-item>
    <ptrn-step-indicator-item label="Review and submit"></ptrn-step-indicator-item>
</ptrn-step-indicator>`;

export const stepIndicatorWc: WebComponentDemo = {
    tag: 'ptrn-step-indicator',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the CDN as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each step is a `ptrn-step-indicator-item` child with its name in `label`.',
    Wrapper: StepIndicatorWc,
    toHtml: (props) => stepIndicatorToHtml(props as Partial<StepIndicatorProps>),
};
