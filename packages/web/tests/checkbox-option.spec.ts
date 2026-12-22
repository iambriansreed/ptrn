import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spec } from '../../react/src/components/CheckboxOption/spec';
import { textLayout } from './computed';
import { mount } from './mount';
import { describeBehaviors } from './spec';

const subject = (attributes = '') =>
    `<ptrn-checkbox-option label="Subscribe" name="news" value="yes" ${attributes}></ptrn-checkbox-option>`;

/** Records the `detail.checked` of every `ptrn-change` that reaches the document. */
async function changes(page: Page) {
    return page.evaluateHandle(() => {
        const seen: boolean[] = [];
        document.addEventListener('ptrn-change', (event) => seen.push((event as CustomEvent).detail.checked));
        return seen;
    });
}

test.describe('ptrn-checkbox-option', () => {
    test('takes part in a form like ptrn-checkbox', async ({ page }) => {
        await mount(page, `<form>${subject()}</form>`);
        await page.getByText('Subscribe').click();
        const entries = await page
            .locator('form')
            .evaluate((form) => [...new FormData(form as HTMLFormElement)].map(([k, v]) => `${k}=${v}`));
        expect(entries).toEqual(['news=yes']);
    });

    // The label was cut to one line with an ellipsis, hiding the end of a long option.
    test('a long label wraps onto more lines inside the row', async ({ page }) => {
        const label = 'Send me the weekly newsletter with every update and the occasional survey';
        await mount(
            page,
            `<div style="width: 200px">${subject(`label="${label}"`).replace('label="Subscribe" ', '')}</div>`,
        );
        const text = page.locator('ptrn-checkbox-option [data-text]');
        await expect(text).toHaveText(label);
        const layout = await textLayout(text, 'label');
        expect(layout).toMatchObject({ clipped: false, ellipsis: false, inside: true });
        expect(layout.lines).toBeGreaterThan(1);
    });

    test('shows the focus ring on the row when the checkbox has keyboard focus', async ({ page }) => {
        await mount(page, subject());
        await page.keyboard.press('Tab');
        await expect(page.locator('ptrn-checkbox-option label')).toHaveCSS('outline-style', 'solid');
    });
});

describeBehaviors(spec, {
    renders: async ({ page }) => {
        await mount(page, subject('checked description="Weekly, no spam."'));
        await expect(page.getByText('Weekly, no spam.')).toBeVisible();
        const control = page.getByRole('checkbox', { name: 'Subscribe', exact: true });
        await expect(control).toBeChecked();
        await expect(control).toHaveAccessibleDescription('Weekly, no spam.');
    },
    toggle: async ({ page }) => {
        await mount(page, subject());
        const events = await changes(page);
        await page.getByText('Subscribe').click();
        await expect(page.getByRole('checkbox')).toBeChecked();

        await page.getByRole('checkbox').focus();
        await page.keyboard.press('Space');
        await expect(page.getByRole('checkbox')).not.toBeChecked();
        expect(await events.jsonValue()).toEqual([true, false]);
    },
    disabled: async ({ page }) => {
        await mount(page, subject('disabled'));
        const events = await changes(page);
        await expect(page.getByRole('checkbox')).toBeDisabled();
        await expect(page.locator('ptrn-checkbox-option [data-ptrn="list-item"]')).toHaveAttribute('data-disabled', '');
        await page.getByText('Subscribe').click({ force: true });
        expect(await events.jsonValue()).toEqual([]);
    },
    'axe-clean': async ({ page }) => {
        await mount(page, subject('checked description="Weekly, no spam."'));
        const results = await new AxeBuilder({ page }).include('ptrn-checkbox-option').analyze();
        expect(results.violations).toEqual([]);
    },
});
