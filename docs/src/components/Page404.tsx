import { Navigate, useLocation } from 'react-router-dom';
import { Page } from 'components/Page';
import { componentsMeta } from 'src/meta';
import { componentPath } from 'src/utils/links';

export function Page404() {
    const { pathname, search, hash } = useLocation();

    // Component pages moved from /<slug> to /components/<slug>. The built site answers the old addresses with redirect
    // stubs (.scripts/prerender.ts); this covers the dev server.
    const moved = componentsMeta.find((component) => `/${component.slug}` === pathname.replace(/\/+$/, ''));
    if (moved) return <Navigate replace to={`${componentPath(moved.slug)}${search}${hash}`} />;

    return (
        <Page>
            <h1 data-page-title>404&apos;d</h1>
            <p>Page not found</p>

            <div style={{ marginTop: '100vh' }}>
                <code>Hello.</code>
            </div>
        </Page>
    );
}
