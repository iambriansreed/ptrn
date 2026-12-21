import { jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { DEFAULT_REQUIRED_NOTE, Form } from './Form';
import { FormExample, presets } from './FormExample';
import { spec } from './spec';
import { Button } from '-/components/Button';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

const form = () => document.querySelector('form') as HTMLFormElement;

describeBehaviors(spec, {
    'renders-form': async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn((event: { preventDefault: () => void }) => event.preventDefault());
        render(
            <Form aria-label="Example" noValidate onSubmit={onSubmit}>
                <Button label="Send" type="submit" />
            </Form>,
        );

        expect(screen.getByRole('form', { name: 'Example' })).toHaveAttribute('novalidate');
        await user.click(screen.getByRole('button', { name: 'Send' }));
        expect(onSubmit).toHaveBeenCalled();
    },
    large: () => {
        const { rerender } = render(<Form>fields</Form>);
        expect(form()).not.toHaveAttribute('data-large');

        rerender(<Form large>fields</Form>);
        expect(form()).toHaveAttribute('data-large');
    },
    legend: () => {
        render(<Form legend="Mailing address">fields</Form>);

        expect(screen.getByRole('group', { name: 'Mailing address' })).toHaveTextContent('fields');
    },
    'required-note': () => {
        const { rerender } = render(<Form>fields</Form>);
        expect(screen.queryByText(DEFAULT_REQUIRED_NOTE)).not.toBeInTheDocument();

        rerender(<Form requiredNote>fields</Form>);
        expect(screen.getByText(DEFAULT_REQUIRED_NOTE)).toBeInTheDocument();

        rerender(<Form requiredNote="Everything is required.">fields</Form>);
        expect(screen.getByText('Everything is required.')).toBeInTheDocument();
    },
    'axe-clean': async () => {
        for (const preset of presets) {
            await hasNoBasicA11yIssues(
                <>
                    {FormExample.render!({
                        props: preset.propState as never,
                        Component: Form as never,
                        setState: () => {},
                        id: 'form',
                    })}
                </>,
            )();
        }
    },
});
