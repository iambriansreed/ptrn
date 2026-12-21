/**
 * Dry-runs `npm pack` for every publishable package and checks what would ship: the license files, the README, no
 * sources or build configuration, and no demo code. Run with `npm run check:pack` after `npm run build:packages`.
 */
import { execSync } from 'node:child_process';

const packages = ['@ptrn/styles', '@ptrn/icons', '@ptrn/react', '@ptrn/web', '@ptrn/mcp'];
const required = ['LICENSE', 'NOTICE.md', 'README.md'];
/**
 * Files one package ships on top of those: @ptrn/react carries DESIGN.md, rendered in its prepack, for coding agents.
 * @ptrn/mcp's bin, entry and catalog are build output that git ignores, so a release that skipped its build would
 * publish the package without them.
 */
const requiredIn = {
    '@ptrn/react': ['DESIGN.md'],
    '@ptrn/mcp': ['dist/stdio.js', 'dist/core/index.js', 'data/catalog.json'],
};
const forbidden = [
    /^src\//,
    /^\.tmp\//,
    /tsconfig/,
    /^build\.ts$/,
    /^meta\.ts$/,
    /Example\.(js|d\.ts|css|css\.js)$/,
    /\/ExamplePlaceholder\//,
    /\.test\./,
    /\.spec\./,
];

let failed = false;
for (const name of packages) {
    const [result] = JSON.parse(
        execSync(`npm pack --dry-run --json --workspace ${name}`, {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }),
    );
    const paths = result.files.map((file) => file.path);
    const problems = [
        ...[...required, ...(requiredIn[name] ?? [])]
            .filter((file) => !paths.includes(file))
            .map((file) => `missing ${file}`),
        ...paths
            .filter((file) => forbidden.some((pattern) => pattern.test(file)))
            .slice(0, 5)
            .map((file) => `ships ${file}`),
    ];
    const size = `${(result.unpackedSize / 1024).toFixed(0)} kB unpacked, ${result.entryCount} files`;
    console.log(
        `${problems.length ? 'FAIL' : 'ok'} ${name}@${result.version}: ${size}${problems.length ? `\n    ${problems.join('\n    ')}` : ''}`,
    );
    if (problems.length) failed = true;
}
process.exit(failed ? 1 : 0);
