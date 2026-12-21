import { Link } from '@ptrn/react/Link/Link';
import { useNavigate } from 'react-router-dom';
import { Ptrn } from 'components/Ptrn';
import { EXTERNAL_LINK_PROPS } from 'src/utils/externalLink';
import { PACKAGES } from 'src/utils/packages';

const REPOSITORY = 'https://github.com/iambriansreed/ptrn';

/**
 * The day the monorepo last changed, from its last commit. Formatted in UTC with a fixed locale, so the prerendered
 * page and the browser that hydrates it print the same text.
 */
const UPDATED = new Date(__REPO_UPDATED__);
const UPDATED_LABEL = UPDATED.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
});

type FooterLink = { label: string; href: string } | { label: string; to: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
    {
        title: 'Community',
        links: [
            { label: 'About', to: '/about' },
            { label: 'Contributing', to: '/contributing' },
            { label: 'Governance', to: '/governance' },
            { label: 'Report an issue', href: `${REPOSITORY}/issues` },
        ],
    },
    {
        title: 'Resources',
        links: [
            { label: 'Changelog', to: '/changelog' },
            { label: 'Source code', href: REPOSITORY },
            { label: 'Packages on npm', href: 'https://www.npmjs.com/org/ptrn' },
        ],
    },
];

/**
 * The site footer: the project pages that stay out of the side nav, where the code lives, the license, the credit the
 * Bespoke Design System's license asks for, that ptrn is not a GSA project (on every page a search can land on), every
 * package the site documents, and the "Made with love" credit Brian's other sites carry. Its column titles are not
 * headings, so the "On this page" menu, which lists every heading in the main area, leaves them out.
 */
export function Footer() {
    const navigate = useNavigate();

    return (
        <footer data-footer>
            {/* The USWDS footer's "Return to top": back up the page, and focus the main area so the keyboard goes too. */}
            <p data-footer-return>
                <a
                    href="#main-content"
                    onClick={(event) => {
                        event.preventDefault();
                        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
                        document.getElementById('main-content')?.focus({ preventScroll: true });
                    }}
                >
                    Return to top
                </a>
            </p>
            <p aria-hidden data-footer-mark>
                ptrn
            </p>
            <div data-footer-columns>
                {COLUMNS.map((column) => (
                    <div key={column.title}>
                        <p data-footer-title id={`footer-${column.title.toLowerCase()}`}>
                            {column.title}
                        </p>
                        <ul aria-labelledby={`footer-${column.title.toLowerCase()}`}>
                            {column.links.map((link) => (
                                <li key={link.label}>
                                    {'to' in link ? (
                                        <Link
                                            href={link.to}
                                            label={link.label}
                                            onClick={(event) => {
                                                event.preventDefault();
                                                navigate(link.to);
                                            }}
                                            variant="subtle"
                                        />
                                    ) : (
                                        <Link
                                            href={link.href}
                                            label={link.label}
                                            rel={EXTERNAL_LINK_PROPS.rel}
                                            trailingIcon="external"
                                            variant="subtle"
                                        />
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div data-footer-legal>
                <div data-footer-about>
                    <p>
                        <Ptrn /> is an independent open source project, released under the{' '}
                        <Link
                            href={`${REPOSITORY}/blob/main/LICENSE`}
                            label="MIT License"
                            rel={EXTERNAL_LINK_PROPS.rel}
                            target="_blank"
                            variant="subtle"
                        />
                        .
                    </p>
                    <p>
                        It started from the components of the Bespoke Design System, released under the{' '}
                        <Link
                            href="https://creativecommons.org/licenses/by/4.0/"
                            label="Creative Commons Attribution 4.0 license"
                            rel={EXTERNAL_LINK_PROPS.rel}
                            target="_blank"
                            variant="subtle"
                        />
                        .
                    </p>
                    <p>
                        It supports the{' '}
                        <Link
                            href="https://designsystem.digital.gov/"
                            label="U.S. Web Design System"
                            rel={EXTERNAL_LINK_PROPS.rel}
                            target="_blank"
                            variant="subtle"
                        />
                        , released into the public domain, and is not affiliated with or endorsed by the General
                        Services Administration (GSA).
                    </p>
                </div>
                <div data-footer-packages>
                    <ul aria-label="Documented packages">
                        {PACKAGES.map((pkg) => (
                            <li key={pkg.name}>
                                {pkg.name} <span>{pkg.version}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div data-footer-credit>
                <p>
                    Made with{' '}
                    <svg aria-label="love" data-footer-heart role="img" viewBox="0 0 24 24">
                        <path d="M12 21s-7.5-4.6-9.8-9.2C.6 8.6 2.4 4.5 6.3 4.5c2.3 0 3.9 1.3 5.7 3.4 1.8-2.1 3.4-3.4 5.7-3.4 3.9 0 5.7 4.1 4.1 7.3C19.5 16.4 12 21 12 21z" />
                    </svg>{' '}
                    by{' '}
                    <Link
                        href="https://iambrian.com"
                        label="Brian Reed"
                        rel={EXTERNAL_LINK_PROPS.rel}
                        target="_blank"
                        variant="subtle"
                    />
                </p>
                <p>
                    Last updated <time dateTime={UPDATED.toISOString()}>{UPDATED_LABEL}</time>
                </p>
            </div>
        </footer>
    );
}
