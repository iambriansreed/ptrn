// The server entry for the prerender step (.scripts/prerender.ts): renders one route of the docs to an HTML string.
// Vite builds it with `vite build --ssr`, so it resolves the same aliases, ?raw imports and @ptrn/react dist as the
// browser bundle, and the markup it writes is what main.tsx hydrates.
import { Writable } from 'node:stream';
import { COLOR_THEMES } from '@ptrn/react/utils/uiContext';
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { BUILD, components, VERSION } from 'src/meta';
import { routeTree } from 'src/routeTree';
import { routes } from 'src/routes';
import { ICON_NAMES, loadIcon } from 'src/utils/icons';
import { canonicalPath, headTitle } from 'src/utils/pageHead';
import { preloadLazy } from 'src/utils/preloadLazy';

export { canonicalPath, headTitle, routes };

/** Where GlobalStateProvider keeps the saved theme, for the inline script that applies it before the page paints. */
export const globalStateKey = `ptrn-global-${VERSION}.${BUILD}`;

export const colorThemes: readonly string[] = COLOR_THEMES;

const handler = createStaticHandler(routeTree as any);

// Every demo component and icon, loaded before the first page renders, so nothing suspends mid-render (see preloadLazy).
const loading = Promise.all([...Object.values(components).map(preloadLazy), ...ICON_NAMES.map(loadIcon)]);

/**
 * Renders the page at `pathname` to the markup that goes inside `#root`.
 *
 * @param pathname - The route's address, such as `/components`.
 */
export async function render(pathname: string) {
    await loading;
    const context = await handler.query(new Request(`http://localhost${pathname}`));
    // A route that redirects (a <Navigate> in a loader) answers with a Response instead of a context.
    if (context instanceof Response) throw new Error(`${pathname} redirects; leave it out of the prerender`);
    const router = createStaticRouter(handler.dataRoutes, context);
    // A stream rather than renderToString, which cannot wait for lazy components; onAllReady waits for every one.
    return new Promise<string>((resolve, reject) => {
        let html = '';
        const sink = new Writable({
            write(chunk, _encoding, done) {
                html += chunk.toString();
                done();
            },
            final(done) {
                resolve(html);
                done();
            },
        });
        const stream = renderToPipeableStream(
            <StrictMode>
                <StaticRouterProvider context={context} hydrate={false} router={router} />
            </StrictMode>,
            {
                onAllReady: () => stream.pipe(sink),
                onShellError: reject,
                onError: reject,
            },
        );
    });
}
