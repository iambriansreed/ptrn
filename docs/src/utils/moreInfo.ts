/**
 * Splits a description into its text and its "more info" link: a paragraph that is only a URL, such as an MDN
 * reference, which the docs show as a separate link instead of in the text. The React props get this split at meta time
 * (`splitMoreInfo` in packages/react/meta.ts); the Web Component manifest keeps the URL in the description, so its
 * tables split it here.
 */
export function splitMoreInfo(description?: string): { description?: string; moreInfo?: string } {
    if (!description) return { description };
    const paragraphs = description.split(/\n\s*\n/);
    const index = paragraphs.findIndex((paragraph) => /^https?:\/\/\S+$/.test(paragraph.trim()));
    if (index === -1) return { description };
    const rest = paragraphs
        .filter((_, i) => i !== index)
        .join('\n\n')
        .trim();
    return { description: rest || undefined, moreInfo: paragraphs[index].trim() };
}

/**
 * What a reference URL documents, in words: `…/Attributes/readonly` and `…/input#name` are the "readonly" and "name"
 * attributes. The name is the page's rather than the prop's, since `readOnly` and `invalid` link to `readonly` and
 * `aria-invalid`.
 */
export function referenceName(href: string): { name: string; kind?: string } {
    const { pathname, hash } = new URL(href);
    const page = pathname.split('/').filter(Boolean).pop() ?? href;
    const name = (hash.slice(1) || page).replace(/_/g, ' ');
    if (/\/ARIA\/Reference\/Roles$/.test(pathname)) return { name: 'ARIA roles' };
    if (/\/Web\/CSS\//.test(pathname)) return { name, kind: 'property' };
    // `#name` is an attribute's own section; `#indeterminate_state_checkboxes` is a section about something else.
    if (/attributes\/[^/]+$/i.test(pathname) || /^#[a-z-]+$/.test(hash)) return { name, kind: 'attribute' };
    return { name };
}
