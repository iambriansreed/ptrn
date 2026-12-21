import { RadioOption } from './RadioOption';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { render } from '-/rtl/util';

const TestBed = () => <RadioOption checked label="Example label" name="Option 1" onChange={() => {}} value="1" />;

describe('RadioOption (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getByLabelText } = render(<TestBed />);

        expect(getByLabelText('Example label')).toBeInTheDocument();
    });

    // The label was cut to one line, with the rest only in a tooltip; it wraps, as a USWDS radio label does.
    it('lets the label wrap instead of truncating it', () => {
        const { getByText } = render(<TestBed />);

        expect(getByText('Example label')).not.toHaveAttribute('data-truncated');
    });
});
