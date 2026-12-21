import { Flex } from './Flex';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { render } from '-/rtl/util';

const TestBed = () => <Flex>Example layout</Flex>;

describe('Flex (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getByText } = render(<TestBed />);

        expect(getByText('Example layout')).toBeInTheDocument();
    });

    // align used to default to flex-start, so the children of a column Flex shrank to their content instead of
    // stretching to its width as they do in CSS.
    it('leaves align-items to CSS without align, so the children stretch', () => {
        const { getByText, rerender } = render(<Flex direction="column">Example layout</Flex>);
        expect(getByText('Example layout').style.alignItems).toBe('');

        rerender(<Flex align="start">Example layout</Flex>);
        expect(getByText('Example layout').style.alignItems).toBe('flex-start');
        rerender(<Flex align="end">Example layout</Flex>);
        expect(getByText('Example layout').style.alignItems).toBe('flex-end');
        rerender(<Flex align="center">Example layout</Flex>);
        expect(getByText('Example layout').style.alignItems).toBe('center');
    });
});
