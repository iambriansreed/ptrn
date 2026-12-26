import { baseline } from '../../../uswds-parity/report.json';
import { ComponentMeta, UswdsComponent } from 'src/meta';

/** The USWDS release ptrn is synced to, from the parity report. `npm run uswds:parity -- --write` updates it. */
export const USWDS_VERSION: string = baseline;

/**
 * Where a ptrn-only component comes from (its `@ptrnOnly` JSDoc): ptrn has it and USWDS does not. Said once here so the
 * component page's description, the index mark and the index key agree. This is the mark's short name: the index mark's
 * tooltip and accessible name.
 */
export const PTRN_ORIGINAL = 'ptrn original';

/** The USWDS names, linked to their pages and joined as a sentence lists them: `A`, `A and B`, `A, B and C`. */
function listLinks(similar: UswdsComponent[]): string {
    const links = similar.map(({ name, url }) => `[${name}](${url})`);
    return links.length > 1 ? `${links.slice(0, -1).join(', ')} and ${links.at(-1)}` : links.join('');
}

/**
 * The sentence a ptrn-only component's description ends with: that it is ptrn's own and, where USWDS has components
 * that do a similar job (its meta's `uswdsSimilar`), which ones, linked to the USWDS site.
 */
export function ptrnOriginalSentence({ uswdsSimilar }: Pick<ComponentMeta, 'uswdsSimilar'>): string {
    if (!uswdsSimilar?.length) return 'This is an original ptrn component.';
    return `This is an original ptrn component, similar to USWDS ${listLinks(uswdsSimilar)}.`;
}

/**
 * The sentence a component with a USWDS counterpart (its meta's `uswds`) ends its description with, linking the USWDS
 * pages, so every component page leads to USWDS: this one, or the ptrn-only sentence above.
 */
export function uswdsSentence({ uswds }: Pick<ComponentMeta, 'uswds'>): string | undefined {
    if (!uswds?.length) return undefined;
    return `This is ptrn's version of USWDS ${listLinks(uswds)}.`;
}
