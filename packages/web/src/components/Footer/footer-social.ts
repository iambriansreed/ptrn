import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One social link of a `ptrn-footer`, the React `social[]` entry. It renders nothing itself: the footer reads it and
 * shows the network's icon.
 *
 * @element ptrn-footer-social
 */
export class PtrnFooterSocial extends LitElement {
    static properties = {
        network: { type: String, reflect: true },
        href: { type: String, reflect: true },
        label: { type: String, reflect: true },
    };

    /** The network, which picks the icon. */
    declare network: 'facebook' | 'github' | 'instagram' | 'linkedin' | 'rss' | 'x' | 'youtube';
    /** The agency's page on the network. */
    declare href: string;
    /** The accessible name of the link. Defaults to the network's name, such as "Facebook". */
    declare label: string;

    constructor() {
        super();
        this.network = 'facebook';
        this.href = '';
        this.label = '';
    }

    createRenderRoot() {
        // No shadow root: the link is data for its footer, which hides it.
        return this;
    }
}

define('ptrn-footer-social', PtrnFooterSocial);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-footer-social': PtrnFooterSocial;
    }
}
