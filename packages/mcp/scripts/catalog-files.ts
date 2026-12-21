/**
 * Renders the catalog as static JSON files, so an assistant that can fetch a web address but cannot run the MCP server
 * can still look up what the server would tell it. The docs site serves them beside llms.txt and DESIGN.md:
 *
 * - `/catalog/` holds the data the site was built from, written by its build (`docs/.scripts/agent-files.ts`).
 * - `/v<version>/catalog/` holds each published @ptrn/react release's data, rebuilt on every deploy from the
 *   `catalog.json` that release ships (`docs/.scripts/catalog-versions.ts`), because GitHub Pages replaces the whole
 *   site each time. `/catalog/versions.json` lists them.
 *
 * Each folder has the same files:
 *
 * - `index.json`: the version, every component with its import path, its docs page and the address of its own file, the
 *   icons file, and each token group with its count and file. Start here.
 * - `components/<Name>.json`: one component in full (props with types, allowed values and defaults, the usage example,
 *   dependencies and the behavior spec): what `get_component` returns, without its length limits.
 * - `icons.json`: every icon with its title, search synonyms, import path and named export.
 * - `tokens/<kind>.json`: one token group, each token with its value in every theme: what `get_tokens` returns for that
 *   group, without its 250-token limit.
 *
 * Searching and `validate_code` need the server: a static file cannot rank a query or check code.
 */
import type { Catalog, Component, ComponentPhase } from '../src/core/types.js';

/** The folder under the site root that holds the site's own data and the list of versions. */
export const CATALOG_DIR = 'catalog';

/** The list of published versions that have a folder. */
export const VERSIONS_FILE = `${CATALOG_DIR}/versions.json`;

/** The folder under the site root for one published version: `v0.0.2/catalog`. */
export function versionDir(version: string): string {
    return `v${version}/${CATALOG_DIR}`;
}

export type CatalogIndex = {
    /** The @ptrn/react version the files describe. */
    version: string;
    generated: string;
    /** DESIGN.md: setup, the rules and the token tiers, which these files do not repeat. */
    design: string;
    /** Every published version with its own folder. */
    versions: string;
    components: {
        name: string;
        /** The first paragraph of the description. */
        description: string;
        phase: ComponentPhase;
        import: string;
        /** The component's docs page. */
        docs: string;
        /** The component's own file. */
        url: string;
    }[];
    icons: { count: number; url: string };
    tokens: { kind: string; count: number; url: string }[];
};

export type CatalogVersions = {
    /** The newest published version, when there is one. */
    latest?: string;
    /** Newest first. */
    versions: { version: string; url: string }[];
};

/** The first paragraph, on one line. */
function summary(text: string): string {
    return text
        .trim()
        .split(/\n\s*\n/)[0]
        .replace(/\s+/g, ' ');
}

/**
 * Every file of one folder, keyed by its path under the site root (`catalog/index.json`), each value the JSON to serve.
 *
 * @param input.catalog The catalog the MCP server serves.
 * @param input.site The docs site origin, without a trailing slash. Addresses are absolute against it, like the links
 *   in llms.txt.
 * @param dir The folder under the site root: `CATALOG_DIR` for the site's own data, `versionDir()` for a release.
 */
export function renderCatalogFiles(
    { catalog, site }: { catalog: Catalog; site: string },
    dir: string = CATALOG_DIR,
): Record<string, string> {
    const { version } = catalog.meta;
    const componentFile = (component: Component) => `${dir}/components/${component.name}.json`;
    const tokenFile = (kind: string) => `${dir}/tokens/${kind}.json`;
    const iconsFile = `${dir}/icons.json`;

    const components = [...catalog.components].sort((a, b) => a.name.localeCompare(b.name));
    const kinds = [...new Set(catalog.tokens.map((token) => token.kind))].sort();
    const tokensOf = (kind: string) => catalog.tokens.filter((token) => token.kind === kind);

    const index: CatalogIndex = {
        version,
        generated: catalog.meta.generated,
        design: `${site}/DESIGN.md`,
        versions: `${site}/${VERSIONS_FILE}`,
        components: components.map((component) => ({
            name: component.name,
            description: summary(component.description),
            phase: component.phase,
            import: component.import,
            docs: `${site}/components/${component.slug}`,
            url: `${site}/${componentFile(component)}`,
        })),
        icons: { count: catalog.icons.length, url: `${site}/${iconsFile}` },
        tokens: kinds.map((kind) => ({ kind, count: tokensOf(kind).length, url: `${site}/${tokenFile(kind)}` })),
    };

    return {
        [`${dir}/index.json`]: JSON.stringify(index),
        ...Object.fromEntries(
            components.map((component) => [componentFile(component), JSON.stringify({ version, component })]),
        ),
        [iconsFile]: JSON.stringify({ version, icons: catalog.icons }),
        ...Object.fromEntries(
            kinds.map((kind) => [
                tokenFile(kind),
                JSON.stringify({ version, kind, tokens: tokensOf(kind).map(({ kind: _kind, ...token }) => token) }),
            ]),
        ),
    };
}

/**
 * `catalog/versions.json`: every published version with the address of its index.
 *
 * @param site The docs site origin, without a trailing slash.
 * @param versions The versions that have a folder, in any order.
 */
export function renderVersionsFile(site: string, versions: string[]): string {
    const sorted = [...new Set(versions)].sort(compareVersions).reverse();
    const file: CatalogVersions = {
        latest: sorted.find((version) => !version.includes('-')) ?? sorted[0],
        versions: sorted.map((version) => ({ version, url: `${site}/${versionDir(version)}/index.json` })),
    };
    return JSON.stringify(file);
}

/** Orders `major.minor.patch` versions, a prerelease (`1.0.0-next.1`) before its release. */
export function compareVersions(a: string, b: string): number {
    const [coreA, preA] = a.split(/-(.*)/s);
    const [coreB, preB] = b.split(/-(.*)/s);
    const numbersA = coreA.split('.').map(Number);
    const numbersB = coreB.split('.').map(Number);
    for (let index = 0; index < 3; index++) {
        const difference = (numbersA[index] ?? 0) - (numbersB[index] ?? 0);
        if (difference) return difference;
    }
    if (preA === preB) return 0;
    if (preA === undefined) return 1;
    if (preB === undefined) return -1;
    return preA.localeCompare(preB, 'en', { numeric: true });
}
