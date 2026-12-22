import { Link } from '@ptrn/react/Link';
import { EXTERNAL_LINK_PROPS } from 'utils/externalLink';
import { referenceName } from 'utils/moreInfo';

/**
 * The sentence that ends a prop's or attribute's description with its reference page, such as its MDN entry: "Learn
 * more about the disabled attribute." The link names what it opens, so it makes sense in a list of links too (2.4.4).
 */
export function MoreInfoLink({ href }: { href?: string }) {
    if (!href) return null;
    const { name, kind } = referenceName(href);
    const label = [name, kind].filter(Boolean).join(' ');
    return (
        <span data-more-info>
            Learn more about {kind ? 'the ' : ''}
            {/* Kept on one line, so the period never wraps to a line of its own after the icon. */}
            <span data-more-info-link>
                <Link
                    aria-label={`${label} (opens in a new tab)`}
                    href={href}
                    label={label}
                    rel={EXTERNAL_LINK_PROPS.rel}
                    size="small"
                    trailingIcon="external"
                />
                .
            </span>
        </span>
    );
}
