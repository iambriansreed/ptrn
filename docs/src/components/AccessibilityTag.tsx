import { Modal } from '@ptrn/react/Modal';
import { Tag } from '@ptrn/react/Tag/Tag';
import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { useState } from 'react';
import { AccessibilityEvidence } from 'components/AccessibilityEvidence';
import { AccessibilityReport, loadAccessibilityReport } from 'src/utils/accessibilityReport';

/**
 * The tag a component page shows beside its phase when the accessibility suite checks the component. Pressing it opens
 * the evidence: every check axe-core ran on the main example, the success criteria each one tests, and the themes it
 * passed in, from the test run that deployed the site (see `.scripts/accessibility-report.ts`).
 */
export function AccessibilityTag({ name, slug }: { name: string; slug: string }) {
    const [open, setOpen] = useState(false);
    // Loaded before the dialog opens: Modal sizes itself to its content when it opens, so content that arrived later
    // would be cut off.
    const [report, setReport] = useState<AccessibilityReport | null | undefined>(undefined);

    const show = async () => {
        if (report === undefined) setReport(await loadAccessibilityReport(slug));
        setOpen(true);
    };

    return (
        <>
            {/* The tooltip says what the short tag leaves out: the checks are automated, not a full audit. */}
            <Tooltip label="Passes WCAG 2.1 Level AA automated tests">
                {({ 'aria-labelledby': tooltipId, ...triggerProps }) => (
                    // The tag's own text stays the button's name (2.5.3: "Passed" is not in "Passes ..."); the
                    // tooltip describes it instead.
                    <button
                        {...triggerProps}
                        aria-describedby={tooltipId}
                        aria-haspopup="dialog"
                        data-accessibility-tested
                        onClick={show}
                        type="button"
                    >
                        <Tag color="primary" label="Passed WCAG 2.1 AA" />
                    </button>
                )}
            </Tooltip>
            <Modal
                description={`The automated accessibility checks ${name} passed.`}
                header={`${name} accessibility tests`}
                onClose={() => setOpen(false)}
                open={open}
            >
                <AccessibilityEvidence name={name} report={report ?? null} />
            </Modal>
        </>
    );
}
