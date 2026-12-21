import './step-indicator.scss';
import { ReactNode } from 'react';
import { ElementProps } from '-/types/common';

export type StepIndicatorProps = {
    /**
     * The names of the steps, in order. Short names read best under the segments; they show from 640px up.
     *
     * @required
     */
    steps: string[];
    /**
     * The step the user is on, counting from 1. The steps before it are complete. Clamped to the steps there are.
     *
     * @default 1
     * @minimum 1
     */
    currentStep?: number;
    /** The text of the heading, after "Step N of M". Defaults to the current step's name. */
    heading?: ReactNode;
    /**
     * The level of the heading element. Pick the one that fits the page's outline.
     *
     * @default 2
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /**
     * Shows each step's name under its segment. Without labels the segments are decorative and only the heading speaks.
     *
     * @default true
     */
    labels?: boolean;
    /**
     * Numbered circles on the segments: `default` (40px) or `small` (24px). They need labels.
     *
     * @default none
     */
    counters?: 'default' | 'none' | 'small';
    /**
     * Centers the labels, and the counters, under their segments.
     *
     * @default false
     */
    centered?: boolean;
};

type Status = 'complete' | 'current' | 'incomplete';

/**
 * Shows where the user is in a multi-step process: a segment per step, filled for the completed ones, with a heading
 * that reads "Step 2 of 5" and names the current step.
 *
 * Follows the USWDS step indicator (`usa-step-indicator`), with its labels, no-labels, counters, small counters and
 * centered forms.
 *
 * @example
 *     import { StepIndicator } from '@ptrn/react/StepIndicator';
 *
 *     <StepIndicator
 *         currentStep={3}
 *         steps={[
 *             'Personal information',
 *             'Household status',
 *             'Supporting documents',
 *             'Signature',
 *             'Review and submit',
 *         ]}
 *     />;
 *
 * @uswds Step indicator
 * @name StepIndicator
 * @phase Stable
 */
export function StepIndicator({
    steps,
    currentStep: currentStepProp = 1,
    heading,
    headingLevel = 2,
    labels = true,
    counters = 'none',
    centered = false,
    ...props
}: ElementProps<StepIndicatorProps, 'div'>) {
    const total = steps.length;
    const currentStep = Math.max(
        1,
        Math.min(Number.isFinite(currentStepProp) ? Math.floor(currentStepProp) : 1, total),
    );
    const status = (number: number): Status =>
        number < currentStep ? 'complete' : number === currentStep ? 'current' : 'incomplete';
    const Heading = `h${headingLevel}` as const;

    return (
        <div
            {...props}
            data-centered={centered || undefined}
            data-counters={labels && counters !== 'none' ? counters : undefined}
            data-labels={labels || undefined}
            data-ptrn="step-indicator"
        >
            <ol aria-hidden={labels ? undefined : true} data-segments>
                {steps.map((name, index) => {
                    const stepStatus = status(index + 1);
                    return (
                        <li
                            aria-current={labels && stepStatus === 'current' ? 'step' : undefined}
                            data-segment
                            data-status={stepStatus}
                            key={index}
                        >
                            {labels && (
                                <span data-segment-label>
                                    {name}
                                    {stepStatus === 'complete' && <span data-sr-only> completed</span>}
                                    {stepStatus === 'incomplete' && <span data-sr-only> not completed</span>}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
            {total > 0 && (
                <div data-header>
                    <Heading data-heading>
                        <span data-heading-counter>
                            <span data-sr-only>Step </span>
                            <span data-current-step>{currentStep}</span> <span data-total-steps>of {total}</span>
                        </span>
                        <span data-heading-text>{heading ?? steps[currentStep - 1]}</span>
                    </Heading>
                </div>
            )}
        </div>
    );
}
