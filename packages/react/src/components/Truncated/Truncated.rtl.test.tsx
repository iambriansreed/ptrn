import userEvent from '@testing-library/user-event';
import { Truncated } from './Truncated';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { withTextLayout } from '-/rtl/layout';
import { render, waitFor } from '-/rtl/util';

const TestBed = () => <Truncated>Example content</Truncated>;

const LONG = 'I will follow the park rules and leave the site as I found it.';

const text = () => document.querySelector('[data-truncated]') as HTMLElement;
const tooltip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
// The floating hook shows by clearing display and fading in; it hides by fading out, leaving display alone.
const isShown = () => {
    const style = tooltip()?.style;
    return !!style && style.display !== 'none' && style.opacity !== '0';
};

describe('Truncated (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getByText } = render(<TestBed />);

        expect(getByText('Example content')).toBeInTheDocument();
    });

    describe('in a box narrower than its text', () => {
        // 200px holds 25 characters at 8px each; LONG has 62.
        let boxWidth: number;
        let restoreLayout: () => void;
        beforeEach(() => {
            boxWidth = 200;
            restoreLayout = withTextLayout({ boxWidth: () => boxWidth, charWidth: 8 });
        });
        afterEach(() => restoreLayout());

        // Regression: once the text measured as cut short, Truncated wrapped it in a Tooltip, which mounted a new span.
        // Measuring the old one took the tooltip off again, and on React 19 that repeated until React stopped with
        // "Maximum update depth exceeded" and unmounted the whole page.
        it('keeps the same element and shows the full text in a tooltip on hover', async () => {
            const user = userEvent.setup();
            // Counts every text element the page ever adds, since a swap inside render() happens before a test sees it.
            const added: Element[] = [];
            const collect = (records: MutationRecord[]) =>
                records.forEach((record) =>
                    record.addedNodes.forEach((node) => {
                        if (node instanceof Element) added.push(node, ...node.querySelectorAll('*'));
                    }),
                );
            const observer = new MutationObserver(collect);
            observer.observe(document.body, { childList: true, subtree: true });

            render(<Truncated>{LONG}</Truncated>);
            await user.hover(text());
            await waitFor(() => expect(isShown()).toBe(true));
            expect(tooltip()).toHaveTextContent(LONG);
            await user.unhover(text());
            await waitFor(() => expect(isShown()).toBe(false));

            collect(observer.takeRecords());
            observer.disconnect();
            expect(new Set(added.filter((element) => element.hasAttribute('data-truncated'))).size).toBe(1);
        });

        it('renders no tooltip until the text is hovered', () => {
            render(<Truncated>{LONG}</Truncated>);

            expect(tooltip()).toBeNull();
        });

        // The text in the page is already the full text, cut short only on screen, so the tooltip is not read again.
        it('leaves the text unlabelled and hides the tooltip from assistive technology', async () => {
            const user = userEvent.setup();
            render(<Truncated>{LONG}</Truncated>);

            await user.hover(text());
            await waitFor(() => expect(isShown()).toBe(true));

            expect(text()).not.toHaveAttribute('aria-labelledby');
            expect(text()).not.toHaveAttribute('role');
            expect(tooltip()!.closest('[aria-hidden="true"]')).not.toBeNull();
        });

        // Regression: the text was measured when it mounted and when it changed, so a box that narrowed later (a menu
        // reaching its final width, a resized window) left a cut-short text with no tooltip.
        it('shows the tooltip for a text cut short after it rendered', async () => {
            const user = userEvent.setup();
            boxWidth = 1000;
            render(<Truncated>{LONG}</Truncated>);

            boxWidth = 200;
            await user.hover(text());

            await waitFor(() => expect(isShown()).toBe(true));
        });

        it('shows no tooltip on hover when the text fits', async () => {
            const user = userEvent.setup();
            render(<Truncated>Fits fine</Truncated>);

            await user.hover(text());

            expect(tooltip()).toBeNull();
        });

        it('uses label for the tooltip when given', async () => {
            const user = userEvent.setup();
            render(<Truncated label="Park rules agreement">{LONG}</Truncated>);

            await user.hover(text());

            await waitFor(() => expect(isShown()).toBe(true));
            expect(tooltip()).toHaveTextContent('Park rules agreement');
        });
    });
});
