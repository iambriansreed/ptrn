import userEvent from '@testing-library/user-event';
import { BannerOfficial } from './BannerOfficial';
import { presets } from './BannerOfficialExample';
import { spec } from './spec';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

describeBehaviors(spec, {
    'renders-official-text': () => {
        render(<BannerOfficial />);

        const region = screen.getByRole('region', { name: 'Official website of the United States government' });
        expect(region).toHaveAttribute('data-ptrn', 'banner-official');
        expect(region).toHaveTextContent('An official website of the United States government');
        expect(screen.getByRole('button', { name: "Here's how you know" })).toBeInTheDocument();
    },
    'toggle-panel': async () => {
        const user = userEvent.setup();
        render(<BannerOfficial id="panel" />);

        const toggle = screen.getByRole('button', { name: "Here's how you know" });
        const panel = document.getElementById('panel');
        expect(toggle).toHaveAttribute('aria-controls', 'panel');
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(panel).not.toBeVisible();

        await user.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(panel).toBeVisible();
        expect(panel).toHaveTextContent('Official websites use .gov');

        await user.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'false');

        render(<BannerOfficial defaultOpen id="open-panel" />);
        expect(document.getElementById('open-panel')).toBeVisible();
    },
    domain: () => {
        render(<BannerOfficial defaultOpen domain="mil" />);

        expect(screen.getByText('Official websites use .mil')).toBeInTheDocument();
        expect(screen.getByText('Secure .mil websites use HTTPS')).toBeInTheDocument();
        expect(screen.queryByText('Official websites use .gov')).not.toBeInTheDocument();
    },
    lang: () => {
        render(<BannerOfficial defaultOpen lang="es" />);

        const region = screen.getByRole('region', { name: 'Un sitio oficial del Gobierno de Estados Unidos' });
        expect(region).toHaveAttribute('lang', 'es');
        expect(screen.getByRole('button', { name: 'Así es como usted puede verificarlo' })).toBeInTheDocument();
        expect(screen.getByText('Los sitios web oficiales usan .gov')).toBeInTheDocument();
    },
    'axe-clean': async () => {
        for (const preset of presets) await hasNoBasicA11yIssues(<BannerOfficial {...preset.propState} />)();
    },
});
