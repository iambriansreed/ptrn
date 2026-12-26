/** Reads the milestones, issues and labels the plan is compared with. Read-only. */
import { Existing, ExistingMilestone } from './plan.js';

type ApiIssue = {
    number: number;
    title: string;
    state: 'closed' | 'open';
    body: string | null;
    labels: ({ name?: string } | string)[];
    milestone: { title: string } | null;
    pull_request?: unknown;
};

async function getAll<T>(url: string, token: string): Promise<T[]> {
    const all: T[] = [];
    for (let page = 1; ; page++) {
        const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}per_page=100&page=${page}`, {
            headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error(`Could not read ${url}: GitHub answered ${response.status}`);
        const batch = (await response.json()) as T[];
        all.push(...batch);
        if (batch.length < 100) return all;
    }
}

export async function readGithub(repository: string, token: string): Promise<Existing> {
    const api = `https://api.github.com/repos/${repository}`;
    const [labels, milestones, issues] = await Promise.all([
        getAll<{ name: string }>(`${api}/labels`, token),
        getAll<ExistingMilestone>(`${api}/milestones?state=all`, token),
        getAll<ApiIssue>(`${api}/issues?state=all`, token),
    ]);
    return {
        labels: labels.map(({ name }) => name),
        milestones,
        issues: issues
            .filter((issue) => !issue.pull_request)
            .map((issue) => ({
                number: issue.number,
                title: issue.title,
                state: issue.state,
                body: issue.body,
                labels: issue.labels.map((label) => (typeof label === 'string' ? label : (label.name ?? ''))),
                milestone: issue.milestone?.title ?? null,
            })),
    };
}
