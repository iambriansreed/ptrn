/** @jest-environment jsdom */
import { styleModule } from './styleModule';

/** Runs a generated `.css.js` module in the test document. */
function load(id: string, css = `/* ${id} */`) {
    new Function(styleModule(id, css))();
}

const order = () =>
    [...document.head.children].map((element) =>
        element instanceof HTMLStyleElement ? (element.dataset.ptrnStyle ?? 'app-style') : 'app-link',
    );

describe('styleModule', () => {
    beforeEach(() => {
        document.head.innerHTML = '';
        delete document.documentElement.dataset.ptrnStyles;
    });

    // Appended at the end of <head>, ptrn's styles came after a production build's stylesheet link and won every tie
    // with the app's own rules.
    it("puts ptrn's styles before the app's stylesheets, in the order they load", () => {
        document.head.innerHTML = '<link rel="stylesheet" href="/app.css"><style>.app {}</style>';
        load('styles-tokens');
        load('styles-base');
        load('components-Button-Button');
        expect(order()).toEqual(['styles-tokens', 'styles-base', 'components-Button-Button', 'app-link', 'app-style']);
    });

    // Every theme also declares its values on :where(:root). A theme loaded later, for one part of the page, came after
    // the default theme and took over a page that has no data-uswds-theme.
    it('puts a theme that loads later before the default theme', () => {
        load('styles-tokens');
        load('styles-themes-default-dark');
        load('styles-themes-default');
        load('styles-base');
        load('styles-themes-forest');
        expect(order()).toEqual([
            'styles-tokens',
            'styles-themes-default-dark',
            'styles-themes-forest',
            'styles-themes-default',
            'styles-base',
        ]);
    });

    it('adds a stylesheet once', () => {
        load('styles-base');
        load('styles-base');
        expect(order()).toEqual(['styles-base']);
    });

    it('adds nothing when the page loads the styles itself', () => {
        document.documentElement.dataset.ptrnStyles = 'external';
        load('styles-base');
        expect(order()).toEqual([]);
    });

    it('keeps the CSS as written', () => {
        const css = ['.a::before { content: "`', '$', '{x}', '`\\\\"; }'].join('');
        load('styles-base', css);
        expect(document.head.querySelector('style')?.textContent).toBe(css);
    });
});
