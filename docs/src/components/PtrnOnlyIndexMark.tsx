import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { PtrnMonogram } from 'src/utils/ptrnMonogram';
import { PTRN_ORIGINAL } from 'src/utils/ptrnOnly';

/**
 * The ptrn monogram after a ptrn-only component's name in the components index, small, like an imprint after a title.
 * It is an image named for what it means, so a screen reader hears it after the link; `decorative` hides it in the key,
 * where the text beside it already says what it means.
 */
export function PtrnOnlyIndexMark({ decorative = false }: { decorative?: boolean }) {
    if (decorative)
        return (
            <span aria-hidden data-ptrn-only-mark="index">
                <PtrnMonogram />
            </span>
        );

    return (
        <Tooltip label={PTRN_ORIGINAL}>
            {(triggerProps) => (
                <span {...triggerProps} aria-label={PTRN_ORIGINAL} data-ptrn-only-mark="index" role="img">
                    <PtrnMonogram />
                </span>
            )}
        </Tooltip>
    );
}
