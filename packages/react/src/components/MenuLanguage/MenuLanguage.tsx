// cspell:ignore Español Tiếng Việt
import './menu-language.scss';
import { SvgCheck } from '@ptrn/icons/Check';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { MouseEvent, useMemo } from 'react';
import { Button, ButtonProps } from '-/components/Button';
import { ListItem } from '-/components/ListItem';
import { Menu } from '-/components/Menu';
import { useId } from '-/hooks/useId';
import { useMenuButton } from '-/hooks/useMenuButton';
import { CommonProps } from '-/types/common';

/** One language a site is available in. */
export type MenuLanguageItem = {
    /** The language's name in that language, as its readers know it: `Español`, `中文`, `Tiếng Việt`. */
    label: string;
    /** The language's BCP 47 tag, such as `es` or `zh-Hans`. Screen readers use it to pronounce `label`. */
    lang: string;
    /**
     * The language's name in the page's own language (`Spanish` on an English page), shown after `label` so readers who
     * can't read the script still know what it is.
     */
    description?: string;
    /** The same page in this language. Leave it out to handle the change in `onChange` instead. */
    href?: string;
    /** Marks the language the page is in now. */
    current?: boolean;
};

export type MenuLanguageProps = CommonProps<'id' | 'owner'> &
    Pick<ButtonProps, 'size' | 'variant'> & {
        /**
         * The languages the page is available in, the current one included. With exactly two, MenuLanguage is a single
         * button to the other one; with three or more, a menu.
         *
         * @example
         *     [
         *         { label: 'English', lang: 'en', href: '/en/', current: true },
         *         { label: 'Español', lang: 'es', description: 'Spanish', href: '/es/' },
         *         { label: 'Tiếng Việt', lang: 'vi', description: 'Vietnamese', href: '/vi/' },
         *     ];
         *
         * @type Array<MenuLanguageItem>
         * @required
         */
        languages: MenuLanguageItem[];
        /**
         * The text on the menu's button. Write it in the page's language.
         *
         * @default Languages
         */
        label?: string;
        /**
         * Which edge of the button the menu lines up with. Use `bottom-end` at the right of a header so the menu opens
         * inward.
         *
         * @default bottom-end
         */
        placement?: 'bottom-end' | 'bottom-start';
        /**
         * Runs when a language is chosen, with its `lang` and the item. Use it to switch languages in a single-page
         * app; call `event.preventDefault()` there to stop a link from loading.
         *
         * @type (lang: String, item: MenuLanguageItem, event?: MouseEvent) => void
         */
        onChange?: (lang: string, item: MenuLanguageItem, event?: MouseEvent<HTMLElement>) => void;
    };

/**
 * Lets readers switch the page to another language. Each language is written in its own script and marked with its
 * `lang`, so a reader finds their language without knowing the current one, and a screen reader pronounces it.
 *
 * With two languages it is one button that names the other language; with three or more, a button that opens a menu of
 * them with the current one checked.
 *
 * @example
 *     import { MenuLanguage } from '@ptrn/react/MenuLanguage';
 *
 *     <MenuLanguage
 *         languages={[
 *             { label: 'English', lang: 'en', current: true },
 *             { label: 'Español', lang: 'es', description: 'Spanish' },
 *             { label: '中文', lang: 'zh', description: 'Chinese' },
 *             { label: 'Tiếng Việt', lang: 'vi', description: 'Vietnamese' },
 *         ]}
 *         onChange={(lang) => action(`Switched to ${lang}`)}
 *     />;
 *
 * @uswds Language selector
 * @name MenuLanguage
 * @phase Stable
 */
export function MenuLanguage({
    languages,
    label = 'Languages',
    size = 'medium',
    variant = 'primary',
    placement = 'bottom-end',
    onChange,
    id: idProp,
    owner,
}: MenuLanguageProps) {
    const id = useId(idProp);

    const items = useMemo(
        () =>
            languages.map((language, index) => ({
                ...language,
                id: `${id}-language-${index}`,
            })),
        [languages, id],
    );

    const { open, setReference, triggerProps, menuProps, itemProps } = useMenuButton({
        items,
        menuId: `${id}-menu`,
        placement,
    });

    if (languages.length < 2) return null;

    // Two languages: one button that names the other.
    if (languages.length === 2) {
        const other = languages.find((language) => !language.current) ?? languages[1];
        // A link when the other language has its own page; Button names an anchor role button unless told otherwise.
        const asLink = other.href ? { as: 'a', href: other.href, hrefLang: other.lang, role: 'link' } : {};
        return (
            <Button
                {...(asLink as object)}
                data-ptrn-menu-language="toggle"
                id={id}
                label={other.label}
                lang={other.lang}
                onClick={(event: MouseEvent<HTMLElement>) => onChange?.(other.lang, other, event)}
                owner={owner || 'menu-language'}
                size={size}
                variant={variant}
            />
        );
    }

    return (
        <>
            <Button
                {...triggerProps}
                id={id}
                innerRef={setReference}
                label={label}
                owner={owner || 'menu-language'}
                size={size}
                variant={variant}
            >
                <span data-button-label>{label}</span>
                <span aria-hidden data-button-icon data-menu-button-arrow>
                    <SvgExpandMore />
                </span>
            </Button>
            {open && (
                <Menu {...menuProps} label={label} owner="menu-language">
                    {items.map((item, index) => {
                        const { onClick, ...rest } = itemProps(item);
                        return (
                            <ListItem
                                {...rest}
                                aria-checked={!!item.current}
                                href={item.href}
                                hrefLang={item.href ? item.lang : undefined}
                                key={item.id}
                                label={item.label}
                                labelProps={{ lang: item.lang }}
                                leading={item.current ? <SvgCheck /> : <span data-check-space />}
                                onClick={(event: MouseEvent<HTMLElement>) => {
                                    onChange?.(item.lang, languages[index], event);
                                    // A link that onChange lets through loads the other page; keep it in the document
                                    // until it does. Otherwise close the menu and return focus to the button.
                                    if (item.href && !event.defaultPrevented) return;
                                    event.preventDefault();
                                    onClick();
                                }}
                                owner="menu-language"
                                role="menuitemradio"
                                trailing={
                                    item.description ? <span data-description>{item.description}</span> : undefined
                                }
                            />
                        );
                    })}
                </Menu>
            )}
        </>
    );
}
