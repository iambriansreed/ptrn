import { Link } from '@ptrn/react/Link';
import { Table } from '@ptrn/react/Table';
import { COLOR_THEMES } from '@ptrn/react/utils/uiContext';
import { AccessibilityCheck, AccessibilityReport } from 'src/utils/accessibilityReport';
import { EXTERNAL_LINK_PROPS } from 'src/utils/externalLink';

const REPOSITORY = 'https://github.com/iambriansreed/ptrn';

const column = (key: string, label: string, width = 'auto') => ({ key, label, width, valign: 'top' as const });

/** `plum-dark` reads as "Plum dark", `project-theme` as "Project". */
const themeName = (theme: string) => {
    const words = theme.replace('project-theme', 'project').replace(/-/g, ' ');
    return words[0].toUpperCase() + words.slice(1);
};

/** "All 14", or the themes themselves when the check ran in only some of them. */
const themeList = (themes: string[], of: string[]) =>
    themes.length === of.length ? `All ${of.length}` : themes.map(themeName).join(', ');

const guideline = (check: AccessibilityCheck) =>
    check.criteria.length
        ? `${check.criteria.join(', ')}${check.level ? `, level ${check.level}` : ''}`
        : 'Best practice';

/**
 * The evidence behind a component's "Passed WCAG 2.1 AA" tag: every check axe-core ran on the main example, the success
 * criteria each one tests and the themes it passed in, from the report `.scripts/accessibility-report.ts` merged out of
 * the test run that deployed the site. Without a report, it says this build has none.
 */
export function AccessibilityEvidence({ name, report }: { name: string; report: AccessibilityReport | null }) {
    if (!report)
        return (
            <div data-accessibility-evidence data-flow>
                <p>
                    This build of the site has no test results. The published site shows the results of the test run
                    that deployed it.
                </p>
                <p>
                    To see them here, run <code>npm run test:a11y</code> and then{' '}
                    <code>npm run accessibility:report</code> in the <code>docs</code> folder, and build the site again.
                </p>
            </div>
        );

    const passed = report.checks.filter((check) => check.passed.length);
    const review = report.checks.filter((check) => check.review.length);
    const date = new Date(report.date).toLocaleDateString('en-US', { dateStyle: 'long' });
    const themes =
        report.themes.length === COLOR_THEMES.length
            ? `all ${COLOR_THEMES.length} themes`
            : `these themes: ${report.themes.map(themeName).join(', ')}`;

    return (
        <div data-accessibility-evidence data-flow>
            <p>
                The {name} example on this page passed every automated check that{' '}
                <span data-nowrap>axe-core {report.axeVersion}</span> ran on it, with no violations, in {themes}. Tested{' '}
                {date}
                {report.commit ? (
                    <>
                        {' '}
                        on commit{' '}
                        <Link
                            href={`${REPOSITORY}/commit/${report.commit}`}
                            label={report.commit.slice(0, 7)}
                            {...EXTERNAL_LINK_PROPS}
                        />
                    </>
                ) : null}
                .
            </p>
            <p>
                Each check tests a success criterion of the Web Content Accessibility Guidelines (WCAG) or a best
                practice. Automated checks catch many problems but not all of them, so they support conformance rather
                than prove it.
            </p>
            <h4>Checks passed ({passed.length})</h4>
            <Table
                columns={[column('check', 'Check', '1fr'), column('guideline', 'WCAG'), column('themes', 'Themes')]}
                data={passed.map((check) => ({
                    id: check.id,
                    check: <Link href={check.helpUrl} label={check.help} {...EXTERNAL_LINK_PROPS} />,
                    guideline: guideline(check),
                    themes: themeList(check.passed, report.themes),
                }))}
                pageSize={200}
                size="small"
            />
            {review.length > 0 && (
                <>
                    <h4>Left for a person to check ({review.length})</h4>
                    <p>
                        axe-core could not decide these on its own, for example the contrast of text over an image, so
                        they need a person to look.
                    </p>
                    <Table
                        columns={[
                            column('check', 'Check', '1fr'),
                            column('guideline', 'WCAG'),
                            column('themes', 'Themes'),
                        ]}
                        data={review.map((check) => ({
                            id: check.id,
                            check: <Link href={check.helpUrl} label={check.help} {...EXTERNAL_LINK_PROPS} />,
                            guideline: guideline(check),
                            themes: themeList(check.review, report.themes),
                        }))}
                        pageSize={200}
                        size="small"
                    />
                </>
            )}
        </div>
    );
}
