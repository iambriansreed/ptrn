import { Scrim } from './Scrim';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { render, screen } from '-/rtl/util';

const TestBed = () => <Scrim aria-label="Example label" onClick={() => {}} visible />;

describe('Scrim (RTL)', () => {
    it('has no basic a11y issues', hasNoBasicA11yIssues(<TestBed />));

    it('renders', () => {
        const { getByLabelText } = render(<TestBed />);

        expect(getByLabelText('Example label')).toBeInTheDocument();
    });

    it('makes what a blocking scrim covers inert, and lets go when it hides', () => {
        const page = (visible: boolean) => (
            <>
                <header>
                    <a href="#home">Home</a>
                </header>
                <main>
                    <form aria-label="Request">
                        <button type="submit">Send</button>
                    </form>
                    <div data-overlay>
                        <Scrim blocking visible={visible} />
                        <p role="status">Sending your request</p>
                    </div>
                </main>
            </>
        );
        const { rerender } = render(page(true));

        expect(screen.getByRole('form', { name: 'Request' })).toHaveAttribute('inert');
        expect(document.querySelector('header')).toHaveAttribute('inert');
        expect(screen.getByText('Sending your request').closest('[inert]')).toBeNull();

        rerender(page(false));
        expect(screen.getByRole('form', { name: 'Request' })).not.toHaveAttribute('inert');
        expect(document.querySelector('header')).not.toHaveAttribute('inert');
    });

    it('works without onClick', () => {
        render(<Scrim />);
        expect(document.querySelector('[data-ptrn="scrim"]')).toBeInTheDocument();
    });
});
