import { StepIndicator } from './StepIndicator';
import { presets } from './StepIndicatorExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const STEPS = ['Personal information', 'Household status', 'Supporting documents', 'Signature', 'Review and submit'];
const root = () => document.querySelector('[data-ptrn="step-indicator"]') as HTMLElement;
const segments = () => [...document.querySelectorAll('[data-segment]')] as HTMLElement[];

describeBehaviors(spec, {
    segments: () => {
        render(<StepIndicator currentStep={3} steps={STEPS} />);

        expect(screen.getAllByRole('listitem')).toHaveLength(5);
        expect(segments().map((segment) => segment.dataset.status)).toEqual([
            'complete',
            'complete',
            'current',
            'incomplete',
            'incomplete',
        ]);
    },
    current: () => {
        const { rerender } = render(<StepIndicator currentStep={3} steps={STEPS} />);
        expect(segments()[2]).toHaveAttribute('aria-current', 'step');
        expect(document.querySelectorAll('[aria-current]')).toHaveLength(1);

        rerender(<StepIndicator currentStep={9} steps={STEPS} />);
        expect(segments()[4]).toHaveAttribute('data-status', 'current');

        rerender(<StepIndicator currentStep={-2} steps={STEPS} />);
        expect(segments()[0]).toHaveAttribute('data-status', 'current');
    },
    'status-text': () => {
        render(<StepIndicator currentStep={3} steps={STEPS} />);

        expect(segments()[0]).toHaveTextContent('Personal information completed');
        expect(segments()[2]).toHaveTextContent(/^Supporting documents$/);
        expect(segments()[3]).toHaveTextContent('Signature not completed');
    },
    heading: () => {
        const { rerender } = render(<StepIndicator currentStep={3} steps={STEPS} />);
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Step 3 of 5Supporting documents');

        rerender(<StepIndicator currentStep={3} heading="Upload your documents" headingLevel={4} steps={STEPS} />);
        expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Step 3 of 5Upload your documents');
    },
    'no-labels': () => {
        render(<StepIndicator currentStep={2} labels={false} steps={STEPS} />);

        expect(document.querySelector('[data-segments]')).toHaveAttribute('aria-hidden', 'true');
        expect(document.querySelector('[data-segment-label]')).toBeNull();
        expect(document.querySelector('[aria-current]')).toBeNull();
    },
    counters: () => {
        const { rerender } = render(<StepIndicator centered counters="small" steps={STEPS} />);
        expect(root()).toHaveAttribute('data-counters', 'small');
        expect(root()).toHaveAttribute('data-centered');

        rerender(<StepIndicator counters="default" labels={false} steps={STEPS} />);
        expect(root()).not.toHaveAttribute('data-counters');
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<StepIndicator {...preset.propState} />)();
        }
    },
});
