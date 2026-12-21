import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { spec } from '../../react/src/components/Form/spec';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const SIGN_IN = `<ptrn-input label="Email address" name="email" type="email" autocomplete="email" required></ptrn-input>
<ptrn-password label="Password" name="password" autocomplete="current-password" required></ptrn-password>
<ptrn-button label="Sign in" type="submit"></ptrn-button>`;

const ADDRESS = `<ptrn-input label="Street address" name="street" autocomplete="address-line1" required></ptrn-input>
<ptrn-input label="City" name="city" autocomplete="address-level2" required></ptrn-input>
<ptrn-input label="ZIP code" name="zip" helper-text="For example, 12345-6789" mask="zip" required></ptrn-input>
<ptrn-button label="Save address" type="submit"></ptrn-button>`;

/** Mirrors the presets in `packages/react/src/components/Form/FormExample.tsx`. */
const PRESETS = {
    'Sign in': `<form><ptrn-form legend="Access your account">${SIGN_IN}</ptrn-form></form>`,
    Address: `<form><ptrn-form legend="Mailing address" large required-note>${ADDRESS}</ptrn-form></form>`,
    Name: `<form><ptrn-form legend="Name" large><ptrn-input label="First or given name" name="first"></ptrn-input><ptrn-input label="Last or family name" name="last"></ptrn-input></ptrn-form></form>`,
};

describeBehaviors(spec, {
    'renders-form': async ({ page }) => {
        await mount(page, PRESETS['Sign in'].replace('<form>', '<form action="#" aria-label="Sign in">'));
        await expect(page.getByRole('form', { name: 'Sign in' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: /Email address/ })).toBeVisible();

        // The fields belong to the native form around the element, and submit with it.
        const submitted = page.evaluate(
            () =>
                new Promise<string>((resolve) =>
                    document.querySelector('form')!.addEventListener('submit', (event) => {
                        event.preventDefault();
                        resolve(new FormData(event.target as HTMLFormElement).get('email') as string);
                    }),
                ),
        );
        await page.getByRole('textbox', { name: /Email address/ }).fill('maya@example.com');
        await page.getByRole('textbox', { name: /Password/ }).fill('a long password');
        await page.getByRole('button', { name: 'Sign in' }).click();
        expect(await submitted).toBe('maya@example.com');
    },
    large: async ({ page }) => {
        await mount(page, PRESETS['Sign in']);
        expect(await page.locator('ptrn-form').evaluate((element) => element.getBoundingClientRect().width)).toBe(320);
        await mount(page, PRESETS.Address);
        expect(await page.locator('ptrn-form').evaluate((element) => element.getBoundingClientRect().width)).toBe(480);
    },
    legend: async ({ page }) => {
        await mount(page, PRESETS['Sign in']);
        const group = page.getByRole('group', { name: 'Access your account' });
        await expect(group).toBeVisible();
        // The slotted fields are inside the fieldset in the accessibility tree, which follows the flattened tree. Each field
        // is no longer wrapped in an unnamed group of its own.
        await expect(page.locator('ptrn-form')).toMatchAriaSnapshot(`
            - group "Access your account":
              - text: /Email address/
              - textbox /Email address/
              - text: /Password/
              - textbox /Password/
              - button "Show"
              - button "Sign in"
        `);

        await mount(page, `<form><ptrn-form>${SIGN_IN}</ptrn-form></form>`);
        await expect(page.locator('ptrn-form').locator('fieldset')).toHaveCount(0);
    },
    'required-note': async ({ page }) => {
        await mount(page, PRESETS.Address);
        await expect(page.getByText('Fields marked (Required) must be filled in.')).toBeVisible();

        await mount(page, `<form><ptrn-form required-note="Every field is required.">${SIGN_IN}</ptrn-form></form>`);
        await expect(page.getByText('Every field is required.')).toBeVisible();

        await mount(page, PRESETS['Sign in']);
        await expect(page.getByText('Fields marked (Required) must be filled in.')).toHaveCount(0);
    },
    'axe-clean': async ({ page }) => {
        for (const html of Object.values(PRESETS)) {
            await mount(page, html);
            const results = await new AxeBuilder({ page }).include('ptrn-form').analyze();
            expect(results.violations).toEqual([]);
        }
    },
});
