/**
 * $ vite-node .scripts/prerender.ts
 *
 * Runs after `vite build` and `vite build --ssr src/entry-server.tsx`: writes every listed route of the docs to its own
 * dist/<path>/index.html with the page already rendered, so GitHub Pages answers a deep link such as /components with
 * that page (status 200) instead of the 404 fallback. main.tsx hydrates the markup.
 *
 * Left out: the catch-all, and routes marked `hide` (unreleased components, the /guidelines redirect). Those still work
 * through dist/404.html, the unrendered shell, which renders the app in the browser as before.
 *
 * Component pages used to live at /<slug> and now live at /components/<slug>. GitHub Pages cannot answer with a server
 * redirect, so each old address gets a stub page that sends the browser on at once and names the new page as canonical,
 * which keeps old links and search results working.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

type RouteLike = { path?: string; title?: string; hide?: boolean; noIndex?: boolean; children?: RouteLike[] };

type ServerEntry = {
    render: (pathname: string) => Promise<string>;
    routes: RouteLike[];
    globalStateKey: string;
    colorThemes: readonly string[];
};

const dist = path.resolve(__dirname, '../dist');
const serverEntry = path.resolve(__dirname, '../dist-ssr/entry-server.js');

/** The site's own origin, for the canonical links of the redirect stubs. */
const cname = path.resolve(__dirname, '../assets/CNAME');
const origin = fs.existsSync(cname) ? `https://${fs.readFileSync(cname, 'utf8').trim()}` : '';

/** Where a component page used to be: /components/button was /button. */
const COMPONENT_PATH = /^\/components\/([^/]+)$/;

const escapeHtml = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The inline script that puts the saved (or ?theme=) theme on <html> before the first paint, so a prerendered page in a
 * dark theme does not flash the default one. It reads what GlobalStateProvider stores through the `store` package,
 * which keeps JSON in localStorage.
 */
const themeScript = (key: string, themes: readonly string[]) =>
    `<script>(function(){try{var themes=${JSON.stringify(themes)};` +
    `var theme=new URLSearchParams(location.search).get('theme');` +
    `if(themes.indexOf(theme)<0){var saved=JSON.parse(localStorage.getItem(${JSON.stringify(key)})||'null');theme=saved&&saved.theme}` +
    `if(themes.indexOf(theme)>-1)document.documentElement.dataset.uswdsTheme=theme}catch(e){}})()</script>`;

/**
 * A page that sends the browser to `to`, keeping the query and hash, before anything paints. The refresh is for a
 * browser without scripts; the canonical link and noindex move search results to the new address.
 */
function redirectStub(to: string, title?: string) {
    const href = escapeHtml(to);
    return [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8" />',
        `<title>${escapeHtml(title ? `ptrn - ${title}` : 'ptrn')}</title>`,
        `<link rel="canonical" href="${escapeHtml(origin + to)}" />`,
        '<meta name="robots" content="noindex" />',
        `<meta http-equiv="refresh" content="0; url=${href}" />`,
        `<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>`,
        '</head>',
        '<body>',
        `<p>This page has moved to <a href="${href}">${href}</a>.</p>`,
        '</body>',
        '</html>',
        '',
    ].join('\n');
}

async function prerender() {
    const { render, routes, globalStateKey, colorThemes }: ServerEntry = await import(pathToFileURL(serverEntry).href);

    const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    if (!shell.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty <div id="root">');

    // Unknown addresses get the plain shell, which renders whatever route the browser asked for.
    fs.writeFileSync(path.join(dist, '404.html'), shell);

    const pages = routes
        .flatMap((route) => route.children ?? [route])
        .filter((route) => route.path && route.path !== '*' && (!route.hide || route.path === '/'));

    for (const route of pages) {
        const pathname = route.path!;
        const markup = await render(pathname);
        const title = route.title ? `ptrn - ${route.title}` : 'ptrn';
        const head = [themeScript(globalStateKey, colorThemes)];
        if (route.noIndex) head.push('<meta name="robots" content="noindex" />');

        const html = shell
            .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
            .replace('</head>', `${head.join('\n')}\n</head>`)
            // `loaded` shows the page at once: the fade in root.scss hides an unstyled first render, and this one
            // arrives styled.
            .replace('<div id="root"></div>', () => `<div id="root" class="loaded">${markup}</div>`);

        const file = path.join(dist, pathname, 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
    }

    // Old component addresses, unreleased components included: their new page still renders through 404.html.
    let redirects = 0;
    for (const route of routes.flatMap((r) => r.children ?? [r])) {
        const slug = route.path?.match(COMPONENT_PATH)?.[1];
        if (!slug) continue;
        const file = path.join(dist, slug, 'index.html');
        // A page of the site that already has this address keeps it.
        if (fs.existsSync(file)) continue;
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, redirectStub(route.path!, route.title));
        redirects += 1;
    }

    console.log(`Prerendered ${pages.length} pages and ${redirects} redirects`);
}

prerender().catch((error) => {
    console.error(error);
    process.exit(1);
});
