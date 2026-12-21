// The fonts load through Vite, which bundles the @fontsource files; the React package does not inject them.
import '@ptrn/styles/fonts.css';
// U.S. Web Design System prose for every markdown page and description: the elements inside a data-prose element.
import '@ptrn/styles/prose.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { components } from 'src/meta';
import { routeTree } from 'src/routeTree';
import { isIconName, loadIcon } from 'src/utils/icons';
import { preloadLazy } from 'src/utils/preloadLazy';
import { hydration } from 'src/utils/useHydrating';

// GitHub Pages serves a prerendered page at its folder, so /components arrives as /components/. The routes, and the
// markup rendered for them, have no trailing slash: drop it before the router reads the address.
const { pathname, search, hash } = window.location;
if (pathname.length > 1 && pathname.endsWith('/')) {
    window.history.replaceState(window.history.state, '', `${pathname.replace(/\/+$/, '')}${search}${hash}`);
}

const router = createBrowserRouter(routeTree as any);

const root = document.getElementById('root')!;

const app = (
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
);

// A built page arrives with its route already rendered (.scripts/prerender.ts), so React takes over that markup. The dev
// server, and an address the prerender did not write, serve an empty #root to render from scratch.
if (root.hasChildNodes()) {
    // The demos render @ptrn/react components through React.lazy (src/meta), and SvgIcon loads each icon the same way.
    // One that is still loading suspends, and the first update above it then throws its server markup away, so load
    // them before hydrating: every demo component, and the icons the page shows. The page is on screen meanwhile.
    const icons = [...root.querySelectorAll('svg[data-ptrn-name]')]
        .map((svg) => svg.getAttribute('data-ptrn-name') ?? '')
        .filter(isIconName);
    Promise.all([...Object.values(components).map(preloadLazy), ...[...new Set(icons)].map(loadIcon)])
        .catch(() => {})
        .then(() => {
            hydration.active = true;
            hydrateRoot(root, app);
        });
} else {
    createRoot(root).render(app);
}

setTimeout(() => {
    /* This makes the flash of unstyled content less noticeable */
    root.classList.add('loaded');
}, 500);
