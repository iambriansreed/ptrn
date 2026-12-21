import { jest } from '@jest/globals';
import { Card } from './Card';
import { presets } from './CardExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const Content = () => (
    <>
        <h3 id="card-title">Project report</h3>
        <p>The latest numbers are ready for your review.</p>
    </>
);
const card = () => document.querySelector('[data-ptrn="card"]') as HTMLElement;

describe('Card', () => {
    it('renders', () => {
        render(
            <Card variant="elevated">
                <Content />
            </Card>,
        );

        expect(screen.getByText('Project report')).toBeInTheDocument();
    });
});

describeBehaviors(spec, {
    'renders-children': () => {
        render(
            <Card>
                <Content />
            </Card>,
        );

        expect(card()).toContainElement(screen.getByText('Project report'));
        expect(card()).toContainElement(screen.getByText('The latest numbers are ready for your review.'));
    },
    variants: () => {
        const { rerender } = render(<Card>Content</Card>);
        expect(card()).toHaveAttribute('data-variant', 'elevated');

        rerender(<Card variant="outlined">Content</Card>);
        expect(card()).toHaveAttribute('data-variant', 'outlined');
    },
    'passes-attributes': () => {
        render(
            <Card aria-labelledby="card-title" data-testid="card" role="region" style={{ width: 400 }}>
                <Content />
            </Card>,
        );

        expect(screen.getByRole('region', { name: 'Project report' })).toBe(card());
        expect(card()).toHaveAttribute('data-testid', 'card');
        expect(card()).toHaveStyle({ width: '400px' });
    },
    'inner-ref': () => {
        const innerRef = jest.fn();
        render(<Card innerRef={innerRef}>Content</Card>);

        expect(innerRef).toHaveBeenCalledWith(card());
    },
    'plain-surface': () => {
        render(
            <Card>
                <Content />
            </Card>,
        );

        expect(card()).not.toHaveAttribute('data-structured');
        expect(screen.getByText('Project report').parentElement).toBe(card());
    },
    parts: () => {
        render(
            <Card
                footer={<a href="/report">Read the report</a>}
                heading="Project report"
                media={<img alt="" src="/a.png" />}
            >
                <p>Body</p>
            </Card>,
        );

        expect(card()).toHaveAttribute('data-structured');
        const parts = [...card().children].map(
            (part) => [...part.attributes].find((attribute) => attribute.name.startsWith('data-card-'))?.name,
        );
        expect(parts).toEqual(['data-card-header', 'data-card-media', 'data-card-body', 'data-card-footer']);
    },
    'heading-level': () => {
        const { rerender } = render(<Card heading="Project report">Body</Card>);
        expect(screen.getByRole('heading', { level: 3, name: 'Project report' })).toBeInTheDocument();

        rerender(
            <Card heading="Project report" headingLevel={2}>
                Body
            </Card>,
        );
        expect(screen.getByRole('heading', { level: 2, name: 'Project report' })).toBeInTheDocument();
    },
    'media-edge': () => {
        const media = () => card().querySelector('[data-card-media]');
        const { rerender } = render(<Card media={<img alt="" src="/a.png" />}>Body</Card>);
        expect(media()).toHaveAttribute('data-card-media', 'flush');

        rerender(
            <Card media={<img alt="" src="/a.png" />} mediaEdge="exdent">
                Body
            </Card>,
        );
        expect(media()).toHaveAttribute('data-card-media', 'exdent');
    },
    'header-first': () => {
        const { rerender } = render(<Card heading="Heading">Body</Card>);
        expect(card()).not.toHaveAttribute('data-header-first');

        rerender(
            <Card headerFirst heading="Heading">
                Body
            </Card>,
        );
        expect(card()).toHaveAttribute('data-header-first');
    },
    flag: () => {
        const { rerender } = render(<Card heading="Heading">Body</Card>);
        expect(card()).toHaveAttribute('data-layout', 'stacked');

        rerender(
            <Card heading="Heading" layout="flag" mediaRight>
                Body
            </Card>,
        );
        expect(card()).toHaveAttribute('data-layout', 'flag');
        expect(card()).toHaveAttribute('data-media-right');
    },
    'axe-clean': async () => {
        await hasNoBasicA11yIssues(
            <Card aria-labelledby="card-title" role="region">
                <Content />
            </Card>,
        )();
        for (const preset of presets) await hasNoBasicA11yIssues(<Card {...preset.propState} />)();
    },
});
