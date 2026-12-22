import { Link } from '@ptrn/react/Link';
import { EXTERNAL_LINK_PROPS } from 'utils/externalLink';

/**
 * A prop's or attribute's reference page, such as its MDN entry, as "More info" with the external-link icon, opening in
 * a new tab. Every row of a table has one, so its accessible name says whose it is (2.4.4).
 */
export function MoreInfoLink({ href, name }: { href?: string; name: string }) {
    if (!href) return null;
    return (
        <div>
            <Link
                aria-label={`More info about ${name} (opens in a new tab)`}
                data-more-info
                href={href}
                label="More info"
                rel={EXTERNAL_LINK_PROPS.rel}
                size="small"
                trailingIcon="external"
            />
        </div>
    );
}
