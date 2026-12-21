import { ComponentProps } from 'react';
import { externalLinkProps } from 'src/utils/externalLink';

/** A link in rendered markdown: one that leaves the site opens in a new window. */
export function ProseLink({ children, ...props }: ComponentProps<'a'>) {
    return (
        <a {...props} {...externalLinkProps(props.href)}>
            {children}
        </a>
    );
}
