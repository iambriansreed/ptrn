/**
 * Commitlint's own report, with the problems first. VS Code's Commit button shows only the first line of a failing
 * hook's output, and commitlint's report starts with "⧗ --- input ---", which says nothing about what is wrong. Leading
 * with one line naming every problem puts the reason in that dialog; the full report still follows for the terminal and
 * CI.
 */
import format from '@commitlint/format';

/**
 * @param {import('@commitlint/types').FormattableReport} report
 * @param {import('@commitlint/types').FormatOptions} options
 */
export default function formatter(report = {}, options = {}) {
    const full = format(report, options);
    const problems = (report.results ?? []).flatMap((result) => [...(result.errors ?? []), ...(result.warnings ?? [])]);
    if (problems.length === 0) return full;
    const summary = problems.map((problem) => `${problem.message} [${problem.name}]`).join('; ');
    return `Commit message: ${summary}\n${full}`;
}
