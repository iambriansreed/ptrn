import { LitElement, html, nothing } from 'lit';
import { unsafeStatic, html as staticHtml } from 'lit/static-html.js';
import { define } from '../../utils/define';
import { uniqueId } from '../../utils/id';
import './navigation-in-page-item';
import styles from './navigation-in-page.scss';

type Section = { label: string; href: string; level: 2 | 3 };
type Group = Section & { children: Section[] };

const ITEM = 'ptrn-navigation-in-page-item';
const LEVELS = ['h2', 'h3', 'h4', 'h5', 'h6'];

const slugify = (text: string) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-') || 'section';

function targetOf(href: string) {
    const id = href.startsWith('#') ? decodeURIComponent(href.slice(1)) : '';
    return id ? document.getElementById(id) : null;
}

/** The scrolling element that holds `node`: the nearest scrollable ancestor, or the page. */
function scrollParent(node: Element | null): HTMLElement | null {
    for (let el = node?.parentElement; el && el !== document.body; el = el.parentElement) {
        const { overflowY } = getComputedStyle(el);
        if (/(auto|scroll|overlay)/.test(overflowY) && el.scrollHeight > el.clientHeight) return el;
    }
    return null;
}

function group(sections: Section[]): Group[] {
    const groups: Group[] = [];
    for (const section of sections) {
        const parent = groups[groups.length - 1];
        if (section.level === 3 && parent) parent.children.push(section);
        else groups.push({ ...section, children: [] });
    }
    return groups;
}

/**
 * The "On this page" list for a long page: a link to each section heading that stays in view as the reader scrolls and
 * marks the section they are reading.
 *
 * It reads the `h2` and `h3` headings from `main` by default, giving any heading without an id one made from its text.
 *
 * How the React props carry over:
 *
 * - `items` becomes `ptrn-navigation-in-page-item` children, each with `label`, `href` and `level`
 * - `contentSelector` and `headingSelector` become `content-selector` and `heading-selector`
 * - `title` becomes the `heading` attribute (`title` is the native tooltip), "On this page" by default
 * - `headingLevel` (and the older `titleLevel`) becomes `heading-level`: `3` as the other components take it, or `h3`
 * - `scrollOffset` becomes `scroll-offset`
 * - `sticky` (on by default) becomes the `static` attribute, which turns it off
 * - `updateHash={false}` becomes the `keep-url` attribute
 *
 * @element ptrn-navigation-in-page
 * @slot - Optional `ptrn-navigation-in-page-item` elements, to list sections by hand instead of reading headings.
 */
export class PtrnNavigationInPage extends LitElement {
    static properties = {
        contentSelector: { type: String, attribute: 'content-selector' },
        headingSelector: { type: String, attribute: 'heading-selector' },
        heading: { type: String },
        headingLevel: { type: String, attribute: 'heading-level' },
        scrollOffset: { type: Number, attribute: 'scroll-offset' },
        notSticky: { type: Boolean, attribute: 'static', reflect: true },
        keepUrl: { type: Boolean, attribute: 'keep-url' },
        _sections: { state: true },
        _active: { state: true },
    };

    static styles = styles;

    /** The element to read headings from, when no items are given. */
    declare contentSelector: string;
    /** Which headings become sections. `h3` nests under the `h2` before it. */
    declare headingSelector: string;
    /** The heading above the list. It also names the navigation landmark. */
    declare heading: string;
    /** The level of the heading: `h2` to `h6`. */
    declare headingLevel: string;
    /** The height in pixels of anything fixed above the content, such as a sticky header. */
    declare scrollOffset: number;
    /** Lets the navigation scroll away with the page instead of staying in view. */
    declare notSticky: boolean;
    /**
     * Leaves the address alone when a section is chosen. Without it the section's `#id` is written into the address,
     * unless the hash is a route (it starts with `#/`, as in a hash-routed app), where that would throw the route
     * away.
     */
    declare keepUrl: boolean;
    declare _sections: Section[];
    declare _active: string | null;

    private readonly _titleId = uniqueId('ptrn-navigation-in-page-title');
    private readonly _observer = new MutationObserver(() => this._read());
    private _frame = 0;
    private _lockUntil = 0;

    constructor() {
        super();
        this.contentSelector = 'main';
        this.headingSelector = 'h2, h3';
        this.heading = 'On this page';
        this.headingLevel = 'h2';
        this.scrollOffset = 0;
        this.notSticky = false;
        this.keepUrl = false;
        this._sections = [];
        this._active = null;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, { subtree: true, childList: true, attributes: true });
        document.addEventListener('scroll', this._onScroll, { capture: true, passive: true });
        window.addEventListener('resize', this._onScroll);
        // Headings after this element in the page are not parsed yet while it upgrades.
        requestAnimationFrame(() => this._read());
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
        cancelAnimationFrame(this._frame);
        document.removeEventListener('scroll', this._onScroll, { capture: true });
        window.removeEventListener('resize', this._onScroll);
    }

    protected updated(changed: Map<string, unknown>) {
        // The navigation sticks below anything fixed above the content.
        if (changed.has('scrollOffset')) {
            const offset = Number(this.scrollOffset) || 0;
            if (offset) this.style.setProperty('--navigation-in-page-offset', `${offset}px`);
            else this.style.removeProperty('--navigation-in-page-offset');
        }
        if (changed.has('contentSelector') || changed.has('headingSelector')) this._read();
    }

    private _read() {
        const given = [...this.querySelectorAll(`:scope > ${ITEM}`)];
        if (given.length) {
            this._sections = given.map((item) => ({
                label: item.getAttribute('label') ?? '',
                href: item.getAttribute('href') ?? '',
                level: item.getAttribute('level') === '3' ? 3 : 2,
            }));
        } else {
            const root = document.querySelector(this.contentSelector || 'main');
            const taken = new Set<string>();
            this._sections = root
                ? [...root.querySelectorAll<HTMLElement>(this.headingSelector || 'h2, h3')]
                      .filter((heading) => !this.contains(heading) && heading.textContent?.trim())
                      .map((heading) => {
                          if (!heading.id) {
                              const base = slugify(heading.textContent || '');
                              let id = base;
                              for (let n = 2; taken.has(id) || document.getElementById(id); n++) id = `${base}-${n}`;
                              heading.id = id;
                          }
                          taken.add(heading.id);
                          return {
                              label: heading.textContent!.trim(),
                              href: `#${heading.id}`,
                              level: heading.tagName === 'H3' ? 3 : 2,
                          } as Section;
                      })
                : [];
        }
        this._track();
    }

    private readonly _onScroll = () => {
        cancelAnimationFrame(this._frame);
        this._frame = requestAnimationFrame(() => this._track());
    };

    /** The current section is the last whose heading has passed `scroll-offset` below the top of its scrolling area. */
    private _track() {
        if (Date.now() < this._lockUntil || !this._sections.length) return;
        const targets = this._sections.map((section) => targetOf(section.href));
        const first = targets.find(Boolean) ?? null;
        if (!first) return;
        const scroller = scrollParent(first);
        const top = (scroller ? scroller.getBoundingClientRect().top : 0) + (Number(this.scrollOffset) || 0) + 8;
        const scrolled = scroller ? scroller.scrollTop : window.scrollY;
        const atEnd = scroller
            ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
            : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        let current = this._sections[0].href;
        targets.forEach((target, index) => {
            if (target && target.getBoundingClientRect().top <= top) current = this._sections[index].href;
        });
        if (atEnd && scrolled > 0) current = this._sections[this._sections.length - 1].href;
        this._active = current;
    }

    private _onClick(section: Section, event: MouseEvent) {
        const target = targetOf(section.href);
        if (!target) return;
        event.preventDefault();
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const offset = Number(this.scrollOffset) || 0;
        if (offset) target.style.scrollMarginTop = `${offset}px`;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        if (!this.keepUrl && !location.hash.startsWith('#/')) history.replaceState(history.state, '', section.href);
        this._active = section.href;
        this._lockUntil = Date.now() + (reduce ? 0 : 800);
        // A keyboard press moves focus to the section, so the next Tab continues from there.
        if (event.detail === 0) {
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        }
    }

    private _link(section: Section) {
        return html`<a
            aria-current=${this._active === section.href ? 'location' : nothing}
            href=${section.href}
            @click=${(event: MouseEvent) => this._onClick(section, event)}
            >${section.label}</a
        >`;
    }

    render() {
        if (!this._sections.length) return nothing;
        // A number, as every other component takes it, or the older tag name.
        const level = /^[2-6]$/.test(String(this.headingLevel)) ? `h${this.headingLevel}` : String(this.headingLevel);
        const tag = unsafeStatic(LEVELS.includes(level) ? level : 'h2');
        return html`<nav aria-labelledby=${this._titleId} data-ptrn="navigation-in-page">
            ${staticHtml`<${tag} data-title id=${this._titleId}>${this.heading || 'On this page'}</${tag}>`}
            <ul>
                ${group(this._sections).map(
                    (section) =>
                        html`<li>
                            ${this._link(section)}
                            ${
                                section.children.length
                                    ? html`<ul>
                                          ${section.children.map((child) => html`<li>${this._link(child)}</li>`)}
                                      </ul>`
                                    : nothing
                            }
                        </li>`,
                )}
            </ul>
        </nav>`;
    }
}

define('ptrn-navigation-in-page', PtrnNavigationInPage);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-in-page': PtrnNavigationInPage;
    }
}
