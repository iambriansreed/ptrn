/**
 * Works out what GitHub should look like for a report: one milestone per USWDS release ahead of the baseline, and one
 * issue per outstanding item. It only plans. Existing milestones and issues are matched by title, so running it again
 * against a repository that is already up to date plans nothing.
 */
import { CATEGORY_LABELS, Category, Item, Release, Report } from './types.js';

export const LABELS: Record<Category, string> = {
    component: 'uswds: component',
    token: 'uswds: token',
    icon: 'uswds: icon',
    'settings-markup': 'uswds: settings-markup',
};

export const milestoneTitle = (version: string) => `USWDS ${version}`;
export const issueTitle = (item: Pick<Item, 'release' | 'title'>) => `USWDS ${item.release}: ${item.title}`;

const START = '<!-- uswds-parity:start -->';
const END = '<!-- uswds-parity:end -->';

export type ExistingMilestone = {
    number: number;
    title: string;
    state: 'closed' | 'open';
    description: string | null;
    open_issues: number;
};
export type ExistingIssue = {
    number: number;
    title: string;
    state: 'closed' | 'open';
    body: string | null;
    labels: string[];
    milestone: string | null;
};
export type Existing = { labels: string[]; milestones: ExistingMilestone[]; issues: ExistingIssue[] };

export type Action =
    | { type: 'close-milestone'; number: number; title: string }
    | { type: 'create-issue'; title: string; body: string; label: string; milestone: string }
    | { type: 'create-label'; name: string }
    | { type: 'create-milestone'; title: string; description: string }
    | { type: 'update-issue'; number: number; title: string; body: string; label: string; milestone: string }
    | { type: 'update-milestone'; number: number; title: string; description: string };

export function issueBody(item: Item, release: Release): string {
    const facts = [
        `Category: ${CATEGORY_LABELS[item.category]}`,
        `USWDS packages: ${item.packages.map((pkg) => `\`${pkg}\``).join(', ')}`,
        `ptrn components: ${item.ptrn.join(', ') || 'none mapped'}`,
        ...(item.breaking ? ['USWDS marks this as a breaking change'] : []),
        ...(item.accessibility ? ['USWDS marks this as an accessibility change'] : []),
    ];
    return [
        START,
        item.detail,
        facts.map((fact) => `- ${fact}`).join('\n'),
        `ptrn today: ${item.reason}`,
        `From the [USWDS ${release.version} release](${release.notesUrl}). To close the gap, make the change or record a decision for \`${item.id}\` in \`uswds-parity/decisions.json\`.`,
        END,
    ].join('\n\n');
}

/** Puts the generated part into an issue's body and leaves anything people wrote around it. */
export function mergeBody(existing: string | null, generated: string): string {
    const text = existing ?? '';
    const [start, end] = [text.indexOf(START), text.indexOf(END)];
    if (start < 0 || end < start) return text.trim() ? `${generated}\n\n${text}` : generated;
    return text.slice(0, start) + generated + text.slice(end + END.length);
}

export function planGithub(report: Report, existing: Existing): { actions: Action[]; warnings: string[] } {
    const actions: Action[] = [];
    const warnings: string[] = [];
    const ahead = report.releases.filter((release) => release.version !== report.baseline);
    const outstanding = report.items.filter(
        (item) => item.classification === 'outstanding' && item.release !== report.baseline,
    );

    for (const label of new Set(outstanding.map((item) => LABELS[item.category])))
        if (!existing.labels.includes(label)) actions.push({ type: 'create-label', name: label });

    for (const release of ahead) {
        const title = milestoneTitle(release.version);
        const description = `Changes in USWDS ${release.version} that ptrn has not covered yet. ${release.notesUrl}`;
        const milestone = existing.milestones.find((candidate) => candidate.title === title);
        if (!milestone) actions.push({ type: 'create-milestone', title, description });
        else if (milestone.description !== description)
            actions.push({ type: 'update-milestone', number: milestone.number, title, description });

        for (const item of outstanding.filter((candidate) => candidate.release === release.version)) {
            const wanted = { title: issueTitle(item), label: LABELS[item.category], milestone: title };
            const generated = issueBody(item, release);
            const issue = existing.issues.find((candidate) => candidate.title === wanted.title);
            if (!issue) {
                actions.push({ type: 'create-issue', ...wanted, body: generated });
                continue;
            }
            if (issue.state === 'closed') warnings.push(`#${issue.number} is closed but the report still lists it`);
            const body = mergeBody(issue.body, generated);
            if (issue.body !== body || !issue.labels.includes(wanted.label) || issue.milestone !== title)
                actions.push({ type: 'update-issue', number: issue.number, ...wanted, body });
        }
    }

    // A milestone closes only once every issue in it is closed and the report has nothing left for it.
    for (const milestone of existing.milestones) {
        const version = milestone.title.match(/^USWDS (\d+\.\d+\.\d+)$/)?.[1];
        if (!version || milestone.state === 'closed' || milestone.open_issues > 0) continue;
        if (outstanding.some((item) => item.release === version)) continue;
        actions.push({ type: 'close-milestone', number: milestone.number, title: milestone.title });
    }
    return { actions, warnings };
}

export function describePlan({ actions, warnings }: ReturnType<typeof planGithub>): string {
    if (!actions.length && !warnings.length) return 'GitHub plan: nothing to create, update or close.';
    const lines = actions.map((action) => {
        if (action.type === 'create-label') return `create label      ${action.name}`;
        if (action.type === 'create-milestone') return `create milestone  ${action.title}`;
        if (action.type === 'update-milestone') return `update milestone  ${action.title}`;
        if (action.type === 'close-milestone') return `close milestone   ${action.title}`;
        const verb = action.type === 'create-issue' ? 'create issue    ' : `update issue #${action.number}`;
        return `${verb}  ${action.title}  [${action.label}] in ${action.milestone}`;
    });
    return ['GitHub plan (nothing has been written):', ...lines, ...warnings.map((text) => `warning: ${text}`)]
        .map((line, index) => (index ? `  ${line}` : line))
        .join('\n');
}
