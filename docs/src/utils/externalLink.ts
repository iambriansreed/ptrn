/** Whether a link leaves the site: an absolute http(s) address on another origin. */
export function isExternalLink(href?: string): boolean {
    if (!href || !/^https?:\/\//i.test(href)) return false;
    if (typeof window === 'undefined') return true;
    return new URL(href).origin !== window.location.origin;
}

/** The attributes every link that leaves the site carries: it opens in a new window, without access to this one. */
export const EXTERNAL_LINK_PROPS = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** `EXTERNAL_LINK_PROPS` for a link that leaves the site, nothing for one that stays. */
export function externalLinkProps(href?: string) {
    return isExternalLink(href) ? EXTERNAL_LINK_PROPS : {};
}
