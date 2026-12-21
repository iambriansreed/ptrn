/** Conventional Commits, enforced by the commit-msg hook and in CI. See CONTRIBUTING.md. */
export default {
    extends: ['@commitlint/config-conventional'],
    // Dependabot writes its own subjects ("Bump x from 1 to 2"); the dependency bumps are reviewed, not lint-checked.
    ignores: [(message) => message.includes('Signed-off-by: dependabot[bot]')],
    // Leads with a one-line summary of the problems, the only line VS Code's commit dialog shows.
    formatter: './scripts/commitlint-formatter.mjs',
    rules: {
        'scope-enum': [
            2,
            'always',
            ['react', 'web', 'icons', 'styles', 'mcp', 'docs', 'plugin', 'tokens', 'ci', 'deps', 'release', 'repo'],
        ],
        'body-max-line-length': [0],
        'footer-max-line-length': [0],
    },
};
