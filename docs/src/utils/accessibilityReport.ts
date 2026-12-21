/**
 * The evidence behind a component's "Passed WCAG 2.1 AA" tag: every check axe-core ran on the component's main example,
 * merged across themes by `.scripts/accessibility-report.ts` from the accessibility suite's records, and served at
 * `accessibility/<slug>.json`.
 */
export type AccessibilityReport = {
    component: string;
    axeVersion: string;
    /** When the report was merged, as an ISO date. */
    date: string;
    /** The commit the results were recorded on, when CI merged them. */
    commit?: string;
    /** The themes the suite checked the component in. */
    themes: string[];
    checks: AccessibilityCheck[];
};

export type AccessibilityCheck = {
    /** The axe-core rule id, such as `color-contrast`. */
    id: string;
    /** What the rule checks, in axe-core's words. */
    help: string;
    /** The rule's page in the axe-core documentation. */
    helpUrl: string;
    /** The success criteria the rule tests, such as `1.4.3`. Empty for a best practice. */
    criteria: string[];
    /** The conformance level of those criteria, when the rule tests one. */
    level?: 'A' | 'AA' | 'AAA';
    /** The themes the check passed in. */
    passed: string[];
    /** The themes where axe-core could not decide, so a person has to check. */
    review: string[];
};

/** The address of a component's report on the site. */
export const accessibilityReportPath = (slug: string) => `/accessibility/${slug}.json`;

/** Fetches a component's report, or null when this build has none (a missing file comes back as the site's HTML page). */
export async function loadAccessibilityReport(slug: string): Promise<AccessibilityReport | null> {
    try {
        const response = await fetch(accessibilityReportPath(slug));
        return response.ok && response.headers.get('content-type')?.includes('json') ? await response.json() : null;
    } catch {
        return null;
    }
}
