import fs from 'fs';
import path from 'path';

import { test, expect } from '@playwright/test';

import { gotoUrl } from './utils';

/**
 * What a search engine and a link preview read, from the HTML as served, since a link preview never runs the app:
 *
 * - Every page in /sitemap.xml has its own title and description, a canonical link to its own address, and a link preview
 *   with a picture that the site serves at the size the tags say.
 * - /robots.txt names the sitemap.
 * - Moving between pages in the app updates the title and the canonical link, which is the address a browser shares.
 */
const site = `https://${fs.readFileSync(path.resolve(import.meta.dirname, '../assets/CNAME'), 'utf-8').trim()}`;

const content = (html: string, name: string) =>
    html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1] ?? '';

test('every page in the sitemap describes itself', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
    expect(urls).toContain(`${site}/`);
    expect(urls).toContain(`${site}/components/button/`);

    const titles: string[] = [];
    for (const url of urls) {
        const response = await request.get(url.slice(site.length));
        expect(response.status(), url).toBe(200);
        const html = await response.text();
        const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
        titles.push(title);

        expect.soft(html, `${url} is its own canonical address`).toContain(`<link rel="canonical" href="${url}" />`);
        expect.soft(html, `${url} is open to search engines`).not.toContain('content="noindex"');
        expect.soft(html.match(/<meta name="description"/g), `${url} has one description`).toHaveLength(1);
        expect.soft(content(html, 'description'), `${url} has a description`).not.toBe('');
        expect.soft(content(html, 'og:title'), url).toBe(title);
        expect.soft(content(html, 'og:description'), url).toBe(content(html, 'description'));
        expect.soft(content(html, 'og:url'), url).toBe(url);
    }
    expect(
        titles.filter((title, index) => titles.indexOf(title) !== index),
        'titles used twice',
    ).toEqual([]);
});

test('the link preview picture is served at the size its tags say', async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    const image = content(html, 'og:image');
    expect(image.startsWith(`${site}/`), image).toBe(true);

    await gotoUrl(page, '/');
    const size = await page.evaluate(async (src) => {
        const picture = new Image();
        picture.src = src;
        await picture.decode();
        return [picture.naturalWidth, picture.naturalHeight].map(String);
    }, image.slice(site.length));
    expect(size).toEqual([content(html, 'og:image:width'), content(html, 'og:image:height')]);
});

test('/robots.txt names the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(`Sitemap: ${site}/sitemap.xml`);
});

test('moving to another page updates the title and canonical link', async ({ page }) => {
    await gotoUrl(page, '/get-started');
    await expect(page).toHaveTitle('Get started | ptrn');
    await page.locator('[data-main]').getByRole('link', { name: 'components page' }).click();
    await expect(page).toHaveTitle('Components | ptrn');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}/components/`);
});
