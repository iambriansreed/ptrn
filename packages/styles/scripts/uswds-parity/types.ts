/** The four kinds of upstream change the report counts. */
export const CATEGORIES = ['component', 'token', 'icon', 'settings-markup'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
    component: 'Components',
    token: 'Tokens',
    icon: 'Icons',
    'settings-markup': 'Settings and markup',
};

export const CLASSIFICATIONS = ['covered', 'outstanding', 'out-of-scope'] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];

/** One upstream change, before it is compared with ptrn. */
export type Delta = {
    /** `<release>/<slug>`: stable between runs, and the key of a decision in decisions.json. */
    id: string;
    release: string;
    category: Category;
    change: 'added' | 'changed' | 'removed';
    title: string;
    detail: string;
    /** Whether the release notes announced it, or only the published files show it. */
    source: 'package' | 'release-notes';
    packages: string[];
    /** The USWDS components it touches, named as `uswdsPages.ts` names them. */
    uswds: string[];
    breaking: boolean;
    accessibility: boolean;
    /** For a token, setting or icon: what the comparison with ptrn needs. Not written to the report. */
    compare?:
        | { kind: 'component'; package: string }
        | { kind: 'icon'; file: string; svg: string | null }
        | { kind: 'setting'; name: string; value: string | null }
        | { kind: 'token'; path: string; value: string | null };
};

/** A change with ptrn's answer to it. */
export type Item = Omit<Delta, 'compare'> & {
    /** The ptrn components tagged `@uswds` with one of the item's USWDS components. */
    ptrn: string[];
    classification: Classification;
    reason: string;
};

export type Release = { version: string; publishedAt: string; notesUrl: string };

/** A person's recorded answer for one item. */
export type Decision = {
    classification: Classification;
    reason: string;
    /** Who agreed the item is out of scope. Required for `out-of-scope`, which is never inferred. */
    approvedBy?: string;
};

export type Counts = Record<Category, { covered: number; outstanding: number; outOfScope: number }>;

export type Report = {
    /** The one-line state the README badge shows. */
    summary: string;
    /** The USWDS release ptrn is synced to, from tokens/uswds.json. */
    baseline: string;
    latest: string;
    /** How many releases are newer than the baseline. */
    releasesAhead: number;
    /** Items from the releases ahead of the baseline. */
    counts: Counts;
    /** The baseline release's own changes, checked so that "synced to" is evidence and not a claim. */
    audit: { version: string; previous: string; counts: Counts };
    releases: Release[];
    items: Item[];
};
