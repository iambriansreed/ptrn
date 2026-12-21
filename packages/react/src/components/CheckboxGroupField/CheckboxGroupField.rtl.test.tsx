import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { presets } from './CheckboxGroupFieldExample';
import { spec } from './spec';
import { CheckboxGroupField, CheckboxGroupFieldProps } from '.';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { withTextLayout } from '-/rtl/layout';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const OPTIONS = [
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' },
    { value: '3', label: 'Option 3' },
];
const Subject = (props: Partial<CheckboxGroupFieldProps>) => (
    <CheckboxGroupField
        label="Example field label"
        name="example-field-name"
        onChange={() => {}}
        options={OPTIONS}
        value={[]}
        {...props}
    />
);
const control = () => document.querySelector('[data-ptrn="checkbox-group"]') as HTMLElement;
const inputs = () => screen.getAllByRole('checkbox');

describe('CheckboxGroupField (RTL)', () => {
    it('renders', () => {
        render(<Subject />);

        expect(screen.getAllByText('Example field label')[0]).toBeInTheDocument();
    });

    describe('with an option label wider than its option', () => {
        const LONG = 'I will follow the park rules and leave the site as I found it.';
        let restoreLayout: () => void;
        beforeEach(() => {
            restoreLayout = withTextLayout({ boxWidth: 200, charWidth: 8 });
        });
        afterEach(() => restoreLayout());

        // Regression: on React 19 an option label cut short re-rendered until React stopped with "Maximum update depth
        // exceeded" and unmounted the page. The label was then cut to one line with the rest in a tooltip; it wraps now,
        // as a USWDS checkbox label does, so the whole label is on screen and there is no tooltip.
        it('renders the full label, wrapping, with no tooltip on hover', async () => {
            const user = userEvent.setup();
            render(<Subject options={[...OPTIONS, { value: 'rules', label: LONG }]} />);

            const label = screen.getByText(LONG);
            expect(label).toHaveAttribute('data-text');
            expect(label).not.toHaveAttribute('data-truncated');
            expect(inputs()).toHaveLength(4);

            await user.hover(label);
            expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument();
        });
    });
});

describeBehaviors(spec, {
    'legend-names-group': () => {
        render(<Subject />);

        const fieldset = screen.getByRole('group', { name: 'Example field label' });
        expect(fieldset.tagName).toBe('FIELDSET');
        expect(fieldset).toContainElement(control());
        expect(control()).toHaveAttribute('role', 'group');
        expect(inputs()).toHaveLength(3);
    },
    'helper-text': () => {
        render(<Subject helperText="Pick what applies" />);

        expect(screen.getByText('Pick what applies')).toBeInTheDocument();
        expect(control()).toHaveAccessibleDescription('Pick what applies');
    },
    'error-message': () => {
        render(<Subject errorMessage="Choose one" helperText="Pick what applies" />);

        const alert = screen.getByRole('alert');
        expect(alert).toHaveTextContent('Choose one');
        expect(screen.queryByText('Pick what applies')).not.toBeInTheDocument();
        inputs().forEach((input) => {
            expect(input).toHaveAttribute('aria-invalid', 'true');
            expect(input).toHaveAttribute('aria-errormessage', alert.id);
        });
    },
    required: () => {
        render(<Subject required />);

        expect(screen.getByRole('group', { name: 'Example field label (Required)' })).toBeInTheDocument();
        inputs().forEach((input) => expect(input).toBeRequired());
    },
    'label-trailing': () => {
        render(<Subject labelTrailing="Optional" />);

        expect(screen.getByText('Optional')).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByRole('group', { name: 'Example field label' })).toBeInTheDocument();
    },
    chooses: async () => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Subject onChange={onChange} />);

        await user.click(screen.getByRole('checkbox', { name: 'Option 2' }));
        expect(onChange).toHaveBeenCalledWith(['2']);
    },
    'axe-clean': async () => {
        for (const preset of presets)
            await hasNoBasicA11yIssues(<CheckboxGroupField onChange={() => {}} {...preset.propState} />)();
        await hasNoBasicA11yIssues(<Subject errorMessage="Choose one" />)();
    },
});
