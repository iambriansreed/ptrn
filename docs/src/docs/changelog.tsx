import { Markdown } from 'components/Markdown';
import { Page } from 'components/Page';
import { PACKAGES } from 'src/utils/packages';

const versionTable = [
    '| Package | Version | Changelog |',
    '| --- | --- | --- |',
    ...PACKAGES.map(
        (pkg) =>
            `| \`${pkg.name}\` | ${pkg.version} | ${pkg.changelog ? `[Notes](#${pkg.folder})` : 'No release yet'} |`,
    ),
].join('\n');

const intro = `# Changelog

Every package follows [semantic versioning](https://semver.org/): a major version for a breaking change, a minor one
for a new feature and a patch for a fix.

This site was built from these package versions. It is rebuilt from \`main\` on every push, so between releases it can
show changes that are not on npm yet.

${versionTable}

${
    PACKAGES.some((pkg) => pkg.changelog)
        ? 'Each package keeps its own changelog, written by the release workflow from the changesets merged since the last release.'
        : 'No package has been released yet. When the release workflow\'s "Version Packages" pull request is merged, it writes each package\'s changelog from the changesets merged since, and the notes appear here.'
}
`;

/** A changelog's headings one level down, so each package's title sits under the page's. */
const demoteHeadings = (markdown: string) => markdown.replace(/^(#{1,5}) /gm, '#$1 ');

/**
 * A changelog's title, then each release as a document of its own: every release repeats the same headings ("Patch
 * Changes"), so their ids need the version as well as the package to be unique.
 */
const splitReleases = (changelog: string) => {
    const [title, ...releases] = changelog.split(/^(?=## )/m);
    return { title, releases: releases.map((md) => ({ md, version: md.match(/^## (.*)/)![1].trim() })) };
};

/** The package versions the site documents, and each package's changelog once a release has written one. */
export function Changelog() {
    return (
        <Page>
            <Markdown md={intro} />
            {PACKAGES.filter((pkg) => pkg.changelog).map((pkg) => {
                const { title, releases } = splitReleases(pkg.changelog!);
                return (
                    <section id={pkg.folder} key={pkg.folder} style={{ marginTop: 'var(--usa-spacing-5)' }}>
                        <Markdown idPrefix={pkg.folder} md={demoteHeadings(title)} />
                        {releases.map(({ md, version }, index) => (
                            // The space prose puts between headings and above a later one, which it leaves out where a
                            // document starts.
                            <div key={version} style={{ marginTop: `var(--usa-spacing-${index ? 5 : 2})` }}>
                                <Markdown
                                    // A version's own heading is `react-0-1-1`, and the ones under it start with that.
                                    idPrefix={(heading) =>
                                        heading === version ? pkg.folder : `${pkg.folder} ${version}`
                                    }
                                    md={demoteHeadings(md)}
                                />
                            </div>
                        ))}
                    </section>
                );
            })}
        </Page>
    );
}
