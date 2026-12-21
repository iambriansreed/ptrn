import { StepIndicatorProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

// The presets follow the USWDS step indicator demos: five steps of a benefits application, on step 3.
const STEPS = ['Personal information', 'Household status', 'Supporting documents', 'Signature', 'Review and submit'];

const preset = (label: string, extra: Partial<StepIndicatorProps>): Preset<StepIndicatorProps> => ({
    label,
    propState: { steps: STEPS, currentStep: 3, labels: true, counters: 'none', centered: false, ...extra },
});

export const presets: Preset<StepIndicatorProps>[] = [
    preset('Default', {}),
    preset('No labels', { labels: false }),
    preset('Centered', { centered: true }),
    preset('Counters', { counters: 'default' }),
    preset('Small counters', { counters: 'small' }),
    preset('Centered counters', { counters: 'default', centered: true }),
    preset('Short', {
        steps: ['Personal information', 'Household status', 'Supporting documents'],
        currentStep: 2,
    }),
];

export const StepIndicatorExample: ComponentExample<StepIndicatorProps> = {
    containerStyle: { width: '100%', alignItems: 'stretch' },
    defaultState: presets[0].propState,
    presets,
    variants: false,
};
