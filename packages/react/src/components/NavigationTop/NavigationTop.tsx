import './navigation-top.scss';
import { SvgClose } from '@ptrn/icons/Close';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { SvgMenu } from '@ptrn/icons/Menu';
import { SvgSearch } from '@ptrn/icons/Search';
import { FormEvent, KeyboardEvent, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useId } from '-/hooks/useId';
import { ElementProps } from '-/types/common';

/**
 * Whether the wide, one-row bar cannot fit its site name, items and secondary links and search. It measures content
 * widths, which are the same in either layout, so switching to the crowded layout does not switch it back. In the
 * narrow layout (behind the menu button) it is never crowded.
 */
function isCrowded(root: Element) {
    const primary = root.querySelector<HTMLElement>('[data-primary]');
    if (!primary || getComputedStyle(primary).display !== 'flex') return false;
    const width = (element: Element | null | undefined) => element?.getBoundingClientRect().width ?? 0;
    const items = [...primary.children].reduce((total, item) => total + width(item), 0);
    const needed =
        width(root.querySelector('[data-identity] a')) + items + width(root.querySelector('[data-secondary]'));
    return needed > root.getBoundingClientRect().width + 1;
}

export type NavigationTopLink = {
    /**
     * The text of the link.
     *
     * @required
     */
    label: string;
    /**
     * Where the link goes.
     *
     * @required
     */
    href: string;
    /**
     * Whether the link is the current page. It gets `aria-current="page"`.
     *
     * @default false
     */
    current?: boolean;
};

export type NavigationTopItem = {
    /**
     * The text of the item.
     *
     * @required
     */
    label: string;
    /** Where the item goes. Leave it out when the item opens `items` instead. */
    href?: string;
    /**
     * Whether the item is the current page, or the section the current page is in.
     *
     * @default false
     */
    current?: boolean;
    /**
     * The links the item opens. With them the item is a button that shows a dropdown, or a megamenu panel when
     * `megamenu` is set.
     *
     * @type Array<NavigationTopLink>
     */
    items?: NavigationTopLink[];
};

export type NavigationTopProps = {
    /**
     * The name of the site, which links home.
     *
     * @example
     *     Federal Agency Name
     *
     * @required
     */
    title: string;
    /**
     * Where the site name links.
     *
     * @default /
     */
    href?: string;
    /** A logo shown before the site name, such as an agency seal. Give it an empty alt: the name follows it. */
    logo?: ReactNode;
    /**
     * The primary navigation. An item with `items` opens a dropdown.
     *
     * @example
     *     [
     *         {
     *             label: 'Services',
     *             items: [
     *                 { label: 'Apply for benefits', href: '#apply' },
     *                 { label: 'Check your status', href: '#status' },
     *                 { label: 'Find an office', href: '#offices' },
     *             ],
     *         },
     *         { label: 'Resources', href: '#resources', current: true },
     *         { label: 'About us', href: '#about' },
     *     ];
     *
     * @type Array<NavigationTopItem>
     * @required
     */
    items: NavigationTopItem[];
    /**
     * Utility links, such as Contact or Sign in. The extended layout shows them above the search in the identity row;
     * the basic layout shows them after the navigation.
     *
     * @type Array<NavigationTopLink>
     */
    secondaryItems?: NavigationTopLink[];
    /**
     * `basic` puts the navigation on the same row as the site name. `extended` gives the navigation its own row under a
     * taller identity row, with room for secondary links and search.
     *
     * @default basic
     */
    variant?: 'basic' | 'extended';
    /**
     * Whether dropdowns open as a full-width panel with the links in columns, for sites with many pages per section.
     *
     * @default false
     */
    megamenu?: boolean;
    /**
     * Called with the query when the search form is sent. When given, a search form is shown.
     *
     * @type (query: String) => void
     */
    onSearch?: (query: string) => void;
    /**
     * The accessible name of the navigation landmark.
     *
     * @default Primary
     */
    label?: string;
    /**
     * The text of the button that opens the navigation on narrow screens.
     *
     * @default Menu
     */
    menuLabel?: string;
    /**
     * The accessible name of the search field and its button.
     *
     * @default Search
     */
    searchLabel?: string;
    /** The id of the header. If not provided one will be generated. */
    id?: string;
};

/**
 * The header of a site: the site name and logo, the primary navigation with dropdowns or megamenus, and optional
 * secondary links and search. Below 48rem of its own width the navigation folds behind one button.
 *
 * @example
 *     import { NavigationTop } from '@ptrn/react/NavigationTop';
 *
 *     <div style={{ width: '100%' }}>
 *         <NavigationTop
 *             title="Federal Agency Name"
 *             items={[
 *                 {
 *                     label: 'Services',
 *                     items: [
 *                         { label: 'Apply for benefits', href: '#apply' },
 *                         { label: 'Check your status', href: '#status' },
 *                     ],
 *                 },
 *                 { label: 'Resources', href: '#resources', current: true },
 *                 { label: 'About us', href: '#about' },
 *             ]}
 *             onSearch={(query) => action(`Searched for ${query}`)}
 *         />
 *     </div>;
 *
 * @uswds Header
 * @name NavigationTop
 * @phase Stable
 */
export function NavigationTop({
    title,
    href = '/',
    logo,
    items = [],
    secondaryItems = [],
    variant = 'basic',
    megamenu = false,
    onSearch,
    label = 'Primary',
    menuLabel = 'Menu',
    searchLabel = 'Search',
    id: idProp,
    ...props
}: ElementProps<NavigationTopProps, 'header'>) {
    const id = useId(idProp);
    const rootRef = useRef<HTMLElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    // A click anywhere outside the header closes an open dropdown.
    useEffect(() => {
        if (openIndex === null) return;
        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setOpenIndex(null);
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [openIndex]);

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== 'Escape') return;
        if (openIndex !== null) {
            rootRef.current?.querySelector<HTMLButtonElement>(`#${id}-item-${openIndex}`)?.focus();
            setOpenIndex(null);
            return;
        }
        if (menuOpen) {
            setMenuOpen(false);
            menuButtonRef.current?.focus();
        }
    };

    // The basic bar moves its navigation to a row of its own when one row cannot hold everything.
    const [crowded, setCrowded] = useState(false);
    // Measured when the content changes, and whenever the header changes size.
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (root) setCrowded(variant !== 'extended' && isCrowded(root));
    }, [variant, items, secondaryItems, onSearch, title]);
    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root || variant === 'extended' || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => setCrowded(isCrowded(root)));
        observer.observe(root);
        return () => observer.disconnect();
    }, [variant]);

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const query = new FormData(form).get('query');
        onSearch?.(typeof query === 'string' ? query : '');
        form.reset();
    };

    return (
        // The header only listens: Escape and focus leaving bubble up from its own buttons and links.
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <header
            data-crowded={crowded || undefined}
            data-megamenu={megamenu || undefined}
            data-menu-open={menuOpen || undefined}
            data-ptrn="navigation-top"
            data-variant={variant}
            id={id}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenIndex(null);
            }}
            onKeyDown={onKeyDown}
            ref={rootRef}
            {...props}
        >
            <div data-layout>
                <div data-identity>
                    <a data-no-link href={href}>
                        {logo && <span data-logo>{logo}</span>}
                        <span data-title>{title}</span>
                    </a>
                </div>
                <button
                    aria-controls={`${id}-menu`}
                    aria-expanded={menuOpen}
                    data-menu-button
                    onClick={() => setMenuOpen((open) => !open)}
                    ref={menuButtonRef}
                    type="button"
                >
                    {menuOpen ? <SvgClose aria-hidden /> : <SvgMenu aria-hidden />}
                    <span>{menuLabel}</span>
                </button>
                <div data-menu id={`${id}-menu`}>
                    <nav aria-label={label}>
                        <ul data-primary>
                            {items.map((item, index) => {
                                const current = item.current || item.items?.some((link) => link.current);
                                if (!item.items?.length) {
                                    return (
                                        <li key={`${item.label}-${index}`}>
                                            <a
                                                aria-current={item.current ? 'page' : undefined}
                                                data-current={current || undefined}
                                                data-item
                                                data-no-link
                                                href={item.href}
                                            >
                                                {item.label}
                                            </a>
                                        </li>
                                    );
                                }
                                const open = openIndex === index;
                                return (
                                    <li data-open={open || undefined} key={`${item.label}-${index}`}>
                                        <button
                                            aria-controls={`${id}-submenu-${index}`}
                                            aria-expanded={open}
                                            data-current={current || undefined}
                                            data-item
                                            id={`${id}-item-${index}`}
                                            onClick={() => setOpenIndex(open ? null : index)}
                                            type="button"
                                        >
                                            <span>{item.label}</span>
                                            <SvgExpandMore aria-hidden />
                                        </button>
                                        <div data-submenu hidden={!open} id={`${id}-submenu-${index}`}>
                                            <ul>
                                                {item.items.map((link, linkIndex) => (
                                                    <li key={`${link.label}-${linkIndex}`}>
                                                        <a
                                                            aria-current={link.current ? 'page' : undefined}
                                                            data-no-link
                                                            href={link.href}
                                                        >
                                                            {link.label}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                    {(secondaryItems.length > 0 || onSearch) && (
                        <div data-secondary>
                            {secondaryItems.length > 0 && (
                                <ul data-secondary-links>
                                    {secondaryItems.map((link, index) => (
                                        <li key={`${link.label}-${index}`}>
                                            <a
                                                aria-current={link.current ? 'page' : undefined}
                                                data-no-link
                                                href={link.href}
                                            >
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {onSearch && (
                                <form aria-label={searchLabel} data-search onSubmit={onSubmit} role="search">
                                    <input aria-label={searchLabel} name="query" type="search" />
                                    <button aria-label={searchLabel} type="submit">
                                        <SvgSearch aria-hidden />
                                    </button>
                                </form>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
