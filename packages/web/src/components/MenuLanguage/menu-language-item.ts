import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One language of a `ptrn-menu-language`, the React `languages[]` entry. It renders nothing itself: the switcher reads
 * its attributes and draws the button or the menu.
 *
 * @element ptrn-menu-language-item
 */
export class PtrnMenuLanguageItem extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        lang: { type: String, reflect: true },
        description: { type: String, reflect: true },
        href: { type: String, reflect: true },
        current: { type: Boolean, reflect: true },
    };

    /** The language's name in that language, as its readers know it: `Español`, `中文`, `Tiếng Việt`. */
    declare label: string;
    /** The language's BCP 47 tag, such as `es` or `zh-Hans`. Screen readers use it to pronounce `label`. */
    declare lang: string;
    /** The language's name in the page's own language (`Spanish` on an English page), shown after `label`. */
    declare description: string;
    /** The same page in this language. Leave it out to handle the change in `ptrn-change` instead. */
    declare href: string;
    /** Marks the language the page is in now. */
    declare current: boolean;

    constructor() {
        super();
        this.label = '';
        this.lang = '';
        this.description = '';
        this.href = '';
        this.current = false;
    }

    createRenderRoot() {
        // No shadow root: the item is data for its switcher, which hides it.
        return this;
    }
}

define('ptrn-menu-language-item', PtrnMenuLanguageItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-menu-language-item': PtrnMenuLanguageItem;
    }
}
