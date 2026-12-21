import { jest } from '@jest/globals';
import { ListCollection, ListCollectionItem } from './ListCollection';
import { presets } from './ListCollectionExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen, within } from '-/rtl/util';

const ITEM: ListCollectionItem = {
    heading: 'Annual report',
    href: '#report',
    description: 'What we changed this year.',
    date: '2026-10-01',
    meta: ['PDF, 2.4 MB'],
    tags: ['Accessibility'],
    thumbnailSrc: '/collection-01.svg',
    thumbnailAlt: 'A mountain',
};
const collection = () => document.querySelector('[data-ptrn="list-collection"]') as HTMLElement;

describeBehaviors(spec, {
    'renders-items': () => {
        const { rerender } = render(<ListCollection items={[ITEM, { ...ITEM, heading: 'Second' }]} />);
        expect(
            within(collection())
                .getAllByRole('heading', { level: 3 })
                .map((h) => h.textContent),
        ).toEqual(['Annual report', 'Second']);
        rerender(<ListCollection headingLevel={2} items={[ITEM]} />);
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Annual report');
    },
    links: () => {
        render(<ListCollection items={[ITEM, { heading: 'Plain' }]} />);
        expect(screen.getByRole('link', { name: 'Annual report' })).toHaveAttribute('href', '#report');
        expect(screen.getByRole('heading', { name: 'Plain' }).querySelector('a')).toBeNull();
    },
    dates: () => {
        render(<ListCollection items={[ITEM]} />);
        const time = collection().querySelector('time')!;
        expect(time).toHaveAttribute('datetime', '2026-10-01');
        expect(time).toHaveTextContent('October 1, 2026');
    },
    calendar: () => {
        render(<ListCollection dateStyle="calendar" items={[ITEM]} />);
        const time = collection().querySelector('time[data-calendar]')!;
        expect(time).toHaveAttribute('datetime', '2026-10-01');
        expect(time).toHaveTextContent('Oct1');
        expect(screen.queryByRole('img')).toBeNull();
    },
    'new-tag': () => {
        const { rerender } = render(<ListCollection items={[ITEM]} />);
        expect(screen.queryByText('New')).toBeNull();
        rerender(<ListCollection items={[{ ...ITEM, isNew: true }]} />);
        const topics = within(screen.getByRole('list', { name: 'Topics' })).getAllByRole('listitem');
        expect(topics.map((li) => li.textContent)).toEqual(['New', 'Accessibility']);
        expect(topics[0]).toHaveAttribute('data-new');
        expect(topics[1]).not.toHaveAttribute('data-new');
    },
    'meta-icon': () => {
        render(
            <ListCollection
                items={[{ ...ITEM, meta: ['Digital.gov', 'Guide'], metaIcon: <svg data-testid="globe" /> }]}
            />,
        );
        const entries = within(screen.getByRole('list', { name: 'More information' })).getAllByRole('listitem');
        const icon = screen.getByTestId('globe');
        expect(entries[1]).toContainElement(icon);
        expect(entries[1]).toHaveTextContent('Digital.gov');
        expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
        expect(entries[2].querySelector('svg')).toBeNull();
    },
    condensed: () => {
        const { rerender } = render(<ListCollection items={[ITEM]} />);
        expect(screen.getByText('What we changed this year.')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'A mountain' })).toBeInTheDocument();
        expect(screen.getByRole('list', { name: 'Topics' })).toBeInTheDocument();

        rerender(<ListCollection condensed items={[ITEM]} />);
        expect(collection()).toHaveAttribute('data-condensed');
        expect(screen.queryByText('What we changed this year.')).toBeNull();
        expect(screen.queryByRole('img')).toBeNull();
        expect(screen.queryByRole('list', { name: 'Topics' })).toBeNull();
        expect(screen.getByRole('list', { name: 'More information' })).toHaveTextContent('PDF, 2.4 MB');
    },
    'passes-attributes': () => {
        const innerRef = jest.fn();
        render(<ListCollection aria-label="News" data-testid="news" innerRef={innerRef} items={[ITEM]} />);
        expect(screen.getByRole('list', { name: 'News' })).toBe(collection());
        expect(collection()).toHaveAttribute('data-testid', 'news');
        expect(innerRef).toHaveBeenCalledWith(collection());
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<ListCollection {...preset.propState} />)();
        }
    },
});
