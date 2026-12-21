import { SvgLink } from '@ptrn/icons/Link';
import { SvgMenu } from '@ptrn/icons/Menu';
import { Card } from '@ptrn/react/Card/Card';
import { Fab } from '@ptrn/react/Fab/Fab';
import { Portal } from '@ptrn/react/Portal/Portal';
import { Txt } from '@ptrn/react/Txt';
import { useFloating } from '@ptrn/react/hooks/useFloating';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { kebabCase } from 'src/utils/kebabCase';

type NavItem = {
    title: string;
    hash: string;
    level: number;
    element: HTMLElement;
};

/**
 * Displays the nav targets in the screen.
 *
 * All headers (h1-h6) within the main content area are used to build the nav.
 *
 * Use title attribute on headers to set the text used in the nav. If title is not set, the text content of the header
 * is used.
 *
 * If id is not set on the header, it will be generated from the title or text content.
 *
 * @name NavContents
 */
export function NavContents() {
    const location = useLocation();
    const [menuItems, setMenuItems] = useState<NavItem[]>([]);

    useEffect(() => {
        const mainElement = document.querySelector<HTMLElement>('[data-main]');

        const nextMenuItems: NavItem[] = Array.from(
            mainElement?.querySelectorAll<HTMLElement>(`h1, h2, h3, h4, h5, h6`) || [],
        )
            .filter((element) => {
                // Headings inside demos (code playgrounds, examples, the per-option renders) are the component's
                // content, not the page's: they repeat across renders, so giving them ids would duplicate ids.
                return !element.closest(
                    '[data-code-editor], [data-example], [data-example-render], [data-option-render]',
                );
            })
            .map((element) => {
                const title = element.title || element.textContent;
                element.id = element.id || kebabCase(title);
                const next = {
                    title: title,
                    hash: `#${element.id}`,
                    level: parseInt(element.tagName.substring(1), 10) - 2,
                    element,
                };
                element.dataset.navTarget = 'true';
                return next;
            });

        setMenuItems(nextMenuItems);
    }, [location.pathname]);

    const [isOpen, setIsOpen] = useState(false);

    const { elements, floatingStyles } = useFloating({
        placement: 'bottom-end',
    });

    // Escape closes the list wherever focus is, and hands focus back to the button when it was inside the list.
    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            const floating = document.querySelector('[data-nav-contents]');
            if (floating?.contains(document.activeElement)) {
                document.querySelector<HTMLElement>('[data-nav-button]')?.focus();
            }
            setIsOpen(false);
        };

        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isOpen]);

    return menuItems.length < 2 ? null : (
        <>
            <Fab
                aria-controls={isOpen ? 'nav-contents' : undefined}
                aria-expanded={isOpen}
                container="page"
                data-nav-button
                icon={<SvgMenu />}
                iconOnly
                innerRef={elements.setReference}
                label="On this page"
                onClick={() => setIsOpen(!isOpen)}
                onMouseOver={() => setIsOpen(true)}
                placement="top-right"
                variant="neutral"
            />
            {isOpen && (
                <Card
                    data-nav-contents
                    id="nav-contents"
                    innerRef={elements.setFloating}
                    onMouseLeave={() => setIsOpen(false)}
                    style={floatingStyles}
                >
                    <Txt as="div" id="nav-contents-title" variant="body-small">
                        On this page
                    </Txt>
                    <nav aria-labelledby="nav-contents-title">
                        {menuItems.flatMap(
                            (link, index) =>
                                !!link && (
                                    <Link
                                        data-level={link.level}
                                        data-ptrn="link"
                                        data-selected={location.hash === link.hash || undefined}
                                        data-subtle
                                        key={`${link.hash}-${index}`}
                                        to={link.hash}
                                    >
                                        {link.title}
                                    </Link>
                                ),
                        )}
                    </nav>
                </Card>
            )}
            {menuItems.map((link, index) => (
                <Portal container={link.element} key={index}>
                    {/* Named apart from the heading it sits in, so the heading does not read its own text twice. */}
                    <a aria-label={`Permalink: ${link.title}`} data-nav-link href={link.hash}>
                        <SvgLink />
                    </a>
                </Portal>
            ))}
        </>
    );
}
