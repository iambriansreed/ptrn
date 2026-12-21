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
