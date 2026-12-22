/**
 * Collects new visual baselines from the screenshots CI already took, instead of rendering them again.
 *
 * When a visual job fails, CI uploads the screenshots that didn't match (or had no baseline) as
 * `visual-actual-<theme>`. They come from the platform the comparison runs on, so they are the new baselines. This
 * script finds the CI run for one commit of one branch, downloads those artifacts and writes the screenshots to a
 * folder under their baseline names. The "Update visual baselines" workflow runs it.
 *
 *     node scripts/ci-baselines.mjs <owner/repo> <branch> <commit> <output folder>
 *
 * It stops, rather than use what it has, when the run is for another commit, is still going, or has a visual job that
 * failed without usable screenshots. Needs the GitHub CLI, signed in with read access to Actions, and `unzip`.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** CI runs on its own for a pull request, and inside main.yml for a push to main. */
const CI_WORKFLOWS = ['.github/workflows/ci.yml', '.github/workflows/main.yml'];
/** The job's name in ci.yml; main.yml puts "CI / " in front of it. */
const VISUAL_JOB = /^(?:CI \/ )?Visual regression \(([a-z-]+)\)$/;
const RENDER_INSTEAD = 'or run this workflow with "Render every screenshot again"';

/** The newest CI run for exactly this commit of this branch, never a fork's branch of the same name. */
export function pickRun(runs, { repo, branch, sha }) {
    return runs
        .filter(
            (run) =>
                run.head_sha === sha &&
                run.head_branch === branch &&
                run.head_repository?.full_name === repo &&
                CI_WORKFLOWS.includes(run.path),
        )
        .sort((a, b) => b.id - a.id)[0];
}

/** The artifact to use for each theme whose visual job failed. Empty when every visual job passed. */
export function pickArtifacts(jobs, artifacts) {
    const visual = jobs.map((job) => ({ ...job, theme: VISUAL_JOB.exec(job.name)?.[1] })).filter((job) => job.theme);
    if (!visual.length) throw new Error('The CI run has no visual regression jobs yet. Wait for it to start them.');

    const running = visual.filter((job) => job.status !== 'completed');
    if (running.length) {
        throw new Error(`Still running: ${running.map((job) => job.name).join(', ')}. Try again when they finish.`);
    }

    return visual
        .filter((job) => job.conclusion !== 'success')
        .map((job) => {
            // Re-running a job leaves the earlier attempt's artifact in place, so only take one this attempt uploaded.
            const artifact = artifacts
                .filter(
                    (candidate) =>
                        candidate.name === `visual-actual-${job.theme}` &&
                        !candidate.expired &&
                        Date.parse(candidate.created_at) >= Date.parse(job.started_at),
                )
                .sort((a, b) => b.id - a.id)[0];
            if (!artifact) {
                throw new Error(
                    `"${job.name}" ended as ${job.conclusion} and left no screenshots, so it stopped before or outside the comparison (or they expired). Re-run that job, ${RENDER_INSTEAD}.`,
                );
            }
            return { theme: job.theme, id: artifact.id };
        });
}

/** Maps each screenshot in a theme's artifact (paths relative to it) to its baseline's file name. */
export function baselineNames(files, theme) {
    // Playwright writes *-previous.png only when a page never held still, and then *-actual.png is an arbitrary frame.
    const unstable = files.filter((file) => file.endsWith('-previous.png'));
    if (unstable.length) {
        const names = unstable.map((file) => path.basename(file, '-previous.png')).join(', ');
        throw new Error(`These screenshots never settled, so they can't be baselines: ${names}. Fix the test first.`);
    }

    const names = new Map();
    for (const file of files.filter((candidate) => candidate.endsWith('-actual.png'))) {
        const name = path.basename(file).replace(/-actual\.png$/, '.png');
        if (!/^[a-z0-9-]+\.png$/.test(name) || !name.endsWith(`-${theme}.png`)) {
            throw new Error(`Unexpected file in visual-actual-${theme}: ${file}`);
        }
        // Playwright cuts the middle out of a long name and puts five characters of a hash there.
        if (/--[0-9a-f]{5}-/.test(name)) {
            throw new Error(`Playwright shortened the name of ${name}. Give that screenshot a shorter one.`);
        }
        if ([...names.values()].includes(name)) throw new Error(`Two screenshots are named ${name}.`);
        names.set(file, name);
    }
    if (!names.size) throw new Error(`visual-actual-${theme} has no screenshots in it.`);
    return names;
}

function main([repo, branch, sha, output]) {
    if (!output) throw new Error('Usage: ci-baselines.mjs <owner/repo> <branch> <commit> <output folder>');

    const gh = (route, options = {}) =>
        execFileSync('gh', ['api', `repos/${repo}/actions/${route}`], { maxBuffer: 2 ** 30, ...options });
    const list = (route, key) => JSON.parse(gh(route, { encoding: 'utf8' }))[key];

    const query = new URLSearchParams({ head_sha: sha, branch, per_page: '100' });
    const run = pickRun(list(`runs?${query}`, 'workflow_runs'), { repo, branch, sha });
    if (!run) {
        throw new Error(
            `CI has not run on ${sha.slice(0, 7)}, the latest commit of ${branch}. Open a pull request for it first, ${RENDER_INSTEAD}.`,
        );
    }
    console.log(`Using ${run.html_url}`);

    const picked = pickArtifacts(
        list(`runs/${run.id}/jobs?per_page=100`, 'jobs'),
        list(`runs/${run.id}/artifacts?per_page=100`, 'artifacts'),
    );
    mkdirSync(output, { recursive: true });
    if (!picked.length) console.log('Every visual job passed: there is nothing to update.');

    for (const { theme, id } of picked) {
        const folder = mkdtempSync(path.join(tmpdir(), `visual-actual-${theme}-`));
        const zip = `${folder}.zip`;
        writeFileSync(zip, gh(`artifacts/${id}/zip`));
        execFileSync('unzip', ['-q', zip, '-d', folder]);
        const names = baselineNames(readdirSync(folder, { recursive: true }), theme);
        for (const [file, name] of names) copyFileSync(path.join(folder, file), path.join(output, name));
        console.log(`${theme}: ${names.size} screenshots`);
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    try {
        main(process.argv.slice(2));
    } catch (error) {
        // The ::error form shows the reason on the run's summary page, not only in the log.
        console.error(`${process.env.GITHUB_ACTIONS ? '::error::' : ''}${error.message}`);
        process.exit(1);
    }
}
