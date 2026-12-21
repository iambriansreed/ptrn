import { jest } from '@jest/globals';
import { Prose } from './Prose';
import { presets } from './ProseExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const prose = () => document.querySelector('[data-ptrn="prose"]') as HTMLElement;

describeBehaviors(spec, {
    'renders-children': () => {
        render(
            <Prose>
                <h2>Who can apply</h2>
            </Prose>,
        );
        expect(prose()).toHaveAttribute('data-prose');
        expect(prose()).toContainElement(screen.getByRole('heading', { name: 'Who can apply' }));
    },
    as: () => {
        const { rerender } = render(<Prose>Text</Prose>);
        expect(prose().tagName).toBe('DIV');
        rerender(<Prose as="article">Text</Prose>);
        expect(prose().tagName).toBe('ARTICLE');
    },
    'passes-attributes': () => {
        const innerRef = jest.fn();
        render(
            <Prose data-testid="prose" innerRef={innerRef} lang="en">
                Text
            </Prose>,
        );
        expect(prose()).toHaveAttribute('data-testid', 'prose');
        expect(prose()).toHaveAttribute('lang', 'en');
        expect(innerRef).toHaveBeenCalledWith(prose());
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(<Prose {...preset.propState} />)();
        }
    },
});
