import { SvgChevronRight } from '@ptrn/icons/ChevronRight';
import { SvgLaunch } from '@ptrn/icons/Launch';
import { SvgLink } from '@ptrn/icons/Link';
import { AnchorHTMLAttributes, ComponentType } from 'react';
import { CommonPropsLibrary, ElementProps } from '-/types/common';

export type LinkProps = Pick<CommonPropsLibrary, 'disabled'> & {
    /**
     * The label of the link.
     *
     * @required
     */
    label: string;
    /** The variant of the link. Controls the icon that is displayed and link target. */
    trailingIcon?: 'chevron' | 'external' | 'link';
    /**
     * The [href](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#href) of the link.
     *
     * @example
     *     https://ptrn.iambrian.com
     */
    href: AnchorHTMLAttributes<unknown>['href'];
    /**
     * The size of the link.
     *
     * @default base
     */
    size?: 'base' | 'large' | 'small';
    /**
     * Change the color of the link to a subtle color. This is useful for links that are not primary actions, for
     * example footer menus.
     *
     * @default default
     */
    variant?: 'default' | 'subtle-inverse' | 'subtle';
    /**
     * The [target](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#target) of the link. If the
     * `trailingIcon` is set to `external`, this will default to `_blank`.
     *
     * @default _self
     */
    target?: '_blank' | '_parent' | '_self' | '_top';
};

/**
 * The trailing icons. Imported with the component rather than lazily: a lazy icon suspends while a server-rendered page
 * hydrates, and any update above it then throws the hydrated link away and renders it again in the browser.
 */
const TRAILING_ICONS: Record<NonNullable<LinkProps['trailingIcon']>, ComponentType> = {
    external: SvgLaunch,
    chevron: SvgChevronRight,
    link: SvgLink,
};

/**
 * This is the standalone link component. Inline links can use the native `a` element.
 *
 * @example
 *     import { Link } from '@ptrn/react/Link';
 *
 *     <Link href="https://example.com/help" label="Help center" trailingIcon="external" />;
 *
 * @uswds Link
 * @name Link
 * @phase Stable
 */
export function Link({ label, trailingIcon, size, variant, target = '_self', ...props }: ElementProps<LinkProps, 'a'>) {
    const TrailingIcon = trailingIcon && TRAILING_ICONS[trailingIcon];

    return (
        <a
            {...props}
            data-ptrn="link"
            data-size={size}
            data-subtle={variant === 'subtle' || undefined}
            data-subtle-inverse={variant === 'subtle-inverse' || undefined}
            data-trailing-icon={trailingIcon || undefined}
            target={trailingIcon === 'external' ? '_blank' : target}
        >
            <span>{label}</span>
            {trailingIcon === 'external' && <span data-sr-only> (opens in a new tab)</span>}
            {TrailingIcon && (
                <span aria-hidden="true" data-link-icon>
                    <TrailingIcon />
                </span>
            )}
        </a>
    );
}
