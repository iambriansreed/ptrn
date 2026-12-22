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
 *
 * Each page's head carries its own title, description, canonical address and link preview (Open Graph) tags, and
 * dist/sitemap.xml and dist/robots.txt list the pages for search engines.
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

type RouteLike = {
    path?: string;
    title?: string;
    description?: string;
    hide?: boolean;
    noIndex?: boolean;
    children?: RouteLike[];
};

type ServerEntry = {
    render: (pathname: string) => Promise<string>;
    routes: RouteLike[];
    canonicalPath: (path: string) => string;
    headTitle: (route: RouteLike) => string;
    globalStateKey: string;
    colorThemes: readonly string[];
};

const dist = path.resolve(__dirname, '../dist');
const serverEntry = path.resolve(__dirname, '../dist-ssr/entry-server.js');

/** The site's own origin, for canonical links, link previews and the sitemap. */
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

/** The picture a link preview shows, made by share-image.ts. */
const SHARE_IMAGE = {
    path: '/share.jpg',
    width: 2400,
    height: 1260,
    alt: 'ptrn: The Foundation for your next Project. Built on the U.S. Web Design System.',
};

/** The search and link preview tags of one page. */
function seoTags(route: RouteLike, title: string, canonicalPath: ServerEntry['canonicalPath']) {
    const url = origin + canonicalPath(route.path!);
    const property = (name: string, content: number | string) =>
        `<meta property="${name}" content="${escapeHtml(String(content))}" />`;
    const tags = [
        `<link rel="canonical" href="${escapeHtml(url)}" />`,
        property('og:type', 'website'),
        property('og:site_name', 'ptrn'),
        property('og:title', title),
        property('og:description', route.description ?? ''),
        property('og:url', url),
        property('og:image', origin + SHARE_IMAGE.path),
        property('og:image:type', 'image/jpeg'),
        property('og:image:width', SHARE_IMAGE.width),
        property('og:image:height', SHARE_IMAGE.height),
        property('og:image:alt', SHARE_IMAGE.alt),
        // X reads the rest from the Open Graph tags.
        '<meta name="twitter:card" content="summary_large_image" />',
    ];
    if (route.path === '/') {
        // The site name Google shows above its results.
        const site = {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'ptrn',
            alternateName: 'Pattern Design System',
            url,
        };
        tags.push(`<script type="application/ld+json">${JSON.stringify(site)}</script>`);
    }
    return tags;
}

/**
 * A page that sends the browser to `to`, keeping the query and hash, before anything paints. The refresh is for a
 * browser without scripts; the canonical link and noindex move search results to the new address.
 */
function redirectStub(to: string, title: string, canonical: string) {
    const href = escapeHtml(to);
    return [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8" />',
        `<title>${escapeHtml(title)}</title>`,
        `<link rel="canonical" href="${escapeHtml(origin + canonical)}" />`,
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
    const { render, routes, canonicalPath, headTitle, globalStateKey, colorThemes }: ServerEntry = await import(
        pathToFileURL(serverEntry).href
    );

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
        const title = headTitle(route);
        if (!route.description) throw new Error(`${pathname} has no description for search results (src/routes.tsx)`);
        const head = [themeScript(globalStateKey, colorThemes), ...seoTags(route, title, canonicalPath)];
        if (route.noIndex) head.push('<meta name="robots" content="noindex" />');

        const html = shell
            .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
            .replace(
                /<meta\s+name="description"[^>]*>/,
                () => `<meta name="description" content="${escapeHtml(route.description!)}" />`,
            )
            .replace('</head>', () => `${head.join('\n')}\n</head>`)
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
        fs.writeFileSync(file, redirectStub(route.path!, headTitle(route), canonicalPath(route.path!)));
        redirects += 1;
    }

    const urls = pages.filter((route) => !route.noIndex).map((route) => origin + canonicalPath(route.path!));
    fs.writeFileSync(
        path.join(dist, 'sitemap.xml'),
        [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`),
            '</urlset>',
            '',
        ].join('\n'),
    );
    fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);

    console.log(`Prerendered ${pages.length} pages and ${redirects} redirects`);
}

prerender().catch((error) => {
    console.error(error);
    process.exit(1);
});
