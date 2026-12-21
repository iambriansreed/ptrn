import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/NavigationSide/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const item = (label: string, href: string, attrs = '', children = '') =>
    `<ptrn-navigation-side-item label="${label}" href="${href}"${attrs}>${children}</ptrn-navigation-side-item>`;

const TWO_LEVELS = [
    item('Benefits overview', '#overview'),
    item(
        'Disability benefits',
        '#disability',
        '',
        item('Eligibility', '#eligibility', ' current') +
            item('How to apply', '#apply') +
            item('After you apply', '#after'),
    ),
    item(
        'Retirement benefits',
        '#retirement',
        '',
        item('When to start', '#when') + item('Working while retired', '#working'),
    ),
    item('Survivor benefits', '#survivor'),
].join('');

const THREE_LEVELS = [
    item('Benefits overview', '#overview'),
    item(
        'Disability benefits',
        '#disability',
        '',
        item('Eligibility', '#eligibility') +
            item(
                'How to apply',
                '#apply',
                '',
                item('Apply online', '#online') +
                    item('Apply by phone', '#phone', ' current') +
                    item('Apply in person', '#in-person'),
            ) +
            item('After you apply', '#after'),
    ),
    item('Retirement benefits', '#retirement'),
].join('');

/** Mirrors the presets in `packages/react/src/components/NavigationSide/NavigationSideExample.tsx`. */
const PRESETS = {
    'Two levels': `<ptrn-navigation-side>${TWO_LEVELS}</ptrn-navigation-side>`,
    'One level': `<ptrn-navigation-side>${item('Benefits overview', '#overview', ' current')}${item('Disability benefits', '#disability')}</ptrn-navigation-side>`,
    'Three levels': `<ptrn-navigation-side>${THREE_LEVELS}</ptrn-navigation-side>`,
    'Expand all': `<ptrn-navigation-side expand-all>${TWO_LEVELS}</ptrn-navigation-side>`,
};

describeBehaviors(spec, {
    landmark: async ({ page }) => {
        await mount(page, PRESETS['Two levels']);
        await expect(page.getByRole('navigation', { name: 'Side navigation' })).toBeVisible();
        await page.locator('ptrn-navigation-side').evaluate((el) => el.setAttribute('label', 'Disability pages'));
        await expect(page.getByRole('navigation', { name: 'Disability pages' })).toBeVisible();
    },
    empty: async ({ page }) => {
        await mount(page, '<ptrn-navigation-side></ptrn-navigation-side>');
        await expect(page.getByRole('navigation')).toHaveCount(0);
    },
    'current-page': async ({ page }) => {
        await mount(page, PRESETS['Three levels']);
        const current = page.locator('ptrn-navigation-side').getByRole('link').and(page.locator('[aria-current]'));
        await expect(current).toHaveCount(1);
        await expect(current).toHaveText('Apply by phone');
        await expect(current).toHaveAttribute('aria-current', 'page');
    },
    'open-branch': async ({ page }) => {
        await mount(page, PRESETS['Two levels']);
        await expect(page.getByRole('link', { name: 'Eligibility' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'When to start' })).toHaveCount(0);
        await page.locator('ptrn-navigation-side').evaluate((el) => el.setAttribute('expand-all', ''));
        await expect(page.getByRole('link', { name: 'When to start' })).toBeVisible();
    },
    'max-depth': async ({ page }) => {
        await mount(
            page,
            `<ptrn-navigation-side expand-all>${item('One', '#1', '', item('Two', '#2', '', item('Three', '#3', '', item('Four', '#4'))))}</ptrn-navigation-side>`,
        );
        await expect(page.getByRole('link', { name: 'Three' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Four' })).toHaveCount(0);
    },
    'on-navigate': async ({ page }) => {
        await mount(page, PRESETS['Two levels']);
        await page.evaluate(() => {
            document.addEventListener('ptrn-navigation-side', (event) => {
                (window as unknown as { detail: unknown }).detail = (event as CustomEvent).detail;
                event.preventDefault();
            });
        });
        await page.getByRole('link', { name: 'How to apply' }).click();
        expect(await page.evaluate(() => (window as unknown as { detail: unknown }).detail)).toEqual({
            label: 'How to apply',
            href: '#apply',
        });
        expect(await page.evaluate(() => location.hash)).toBe('');
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-navigation-side').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
