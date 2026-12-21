import './progress-circle.scss';
import { ProgressCircleSVG } from './ProgressCircleSVG';
import { Txt } from '-/components/Txt';
import { useId } from '-/hooks/useId';
import { TxtVariant } from '-/utils/txtVariants';

export type ProgressCircleProps = {
    /** The label of the progress circle. */
    label: string;
    /**
     * The size of the label and progress circle.
     *
     * @default medium
     */
    size?: 'large' | 'medium' | 'small';
    /**
     * The position of the label in relation to the progress circle.
     *
     * @default bottom
     */
    labelPosition?: 'bottom' | 'left' | 'right' | 'top';
};

/**
 * A rotating circle or pill that shows the status or completion of a process that is part of a user flow.
 *
 * @example
 *     import { ProgressCircle } from '@ptrn/react/ProgressCircle';
 *
 *     <ProgressCircle label="Loading results" />;
 *
 * @name ProgressCircle
 * @phase Stable
 * @ptrnOnly
 */
function ProgressCircle({ label, labelPosition, size = 'medium' }: ProgressCircleProps) {
    let variant: TxtVariant = 'labels-base';

    if (size === 'small') variant = 'labels-small';
    else if (size === 'large') variant = 'labels-large';

    const labelId = useId();

    return (
        <div
            aria-labelledby={labelId}
            data-label-position={labelPosition}
            data-ptrn="progress-circle"
            data-size={size}
            role="progressbar"
        >
            <ProgressCircle.SVG />
            <Txt id={labelId} variant={variant}>
                {label || 'Loading ...'}
            </Txt>
        </div>
    );
}

ProgressCircle.SVG = ProgressCircleSVG;

export { ProgressCircle };
