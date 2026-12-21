import { SvgDelete } from '@ptrn/icons/Delete';
import { Button } from '@ptrn/react/Button';
import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { routes } from 'src/routes';
import { RouteLink } from 'src/types';
import { useGlobalState } from 'src/utils/globalState';

/** Whether a route gets a link in the side nav: hidden and footer-only pages do not. */
const inSideNav = (route: RouteLink) => !route.hide && !route.footerOnly;

/** The side nav's sections, each with the pages it links to; a section with none is left out. */
const sections = routes
    .filter((route) => !route.hide)
    .map((route) => ({ title: route.title, links: (route.children || [route]).filter(inSideNav) }))
    .filter((section) => section.links.length > 0);

export const NavSide = () => {
    const location = useLocation();
    const { resetGlobalState } = useGlobalState();

    return (
        <nav aria-label="Site" data-navigation>
            {/* Lists of links, not an ARIA menu: a menu promises arrow-key navigation and hides the links from a screen
                reader's list of links. Each section is a list named by its title, and the current page is marked. */}
            <div data-nav-sections>
                {sections.map((section, index) => {
                    const titleId = `nav-section-${index}`;

                    return (
                        <Fragment key={section.title}>
                            <div data-header id={titleId}>
                                {section.title}
                            </div>
                            <ul aria-labelledby={titleId}>
                                {section.links.map((r) => {
                                    const current = location.pathname === r.path;

                                    return (
                                        <li key={r.path}>
                                            <Link
                                                aria-current={current ? 'page' : undefined}
                                                data-link
                                                data-selected={current || undefined}
                                                data-subtle
                                                to={r.path!}
                                            >
                                                {r.navTitle || r.title}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Fragment>
                    );
                })}
            </div>
            <Button
                destructive
                icon={<SvgDelete />}
                label="Reset all state"
                onClick={() => {
                    resetGlobalState();
                    setTimeout(() => window.location.reload(), 100);
                }}
                size="x-small"
                style={{ margin: 'var(--usa-spacing-6) var(--usa-spacing-3)' }}
            />
        </nav>
    );
};
