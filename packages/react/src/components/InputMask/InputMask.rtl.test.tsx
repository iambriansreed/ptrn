import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { applyMaskTemplate, INPUT_MASKS, InputMaskValue } from './InputMask';
import { spec } from './spec';
import { Field } from '-/components/Field';
import { Input } from '-/components/Input';
import { hasNoBasicA11yIssues } from '-/rtl/hasNoBasicA11yIssues';
import { describeBehaviors } from '-/rtl/spec';
import { render, screen } from '-/rtl/util';

function Masked({ mask = 'ssn', onValue }: { mask?: InputMaskValue; onValue?: (value: string) => void }) {
    const [value, setValue] = useState('');
    return (
        <Field controlId="masked" helperText={INPUT_MASKS.ssn.example} label="Social Security number">
            <Input
                id="masked"
                mask={mask}
                name="masked"
                onChange={(next) => {
                    setValue(next ?? '');
                    onValue?.(next ?? '');
                }}
                value={value}
            />
        </Field>
    );
}

const input = () => screen.getByRole('textbox', { name: /Social Security number/ });
const maskEl = () => document.querySelector('[data-ptrn-utility="input-mask"]');

describe('applyMaskTemplate', () => {
    it.each([
        ['123456789', 'ssn', '123 45 6789'],
        ['1234567890', 'phone', '123-456-7890'],
        ['12345', 'zip', '12345'],
        ['123456789', 'zip', '12345-6789'],
        ['a1b2c3', 'alphanumeric', 'a1b 2c3'],
        ['4111111111111111', 'card', '4111 1111 1111 1111'],
        ['(123) 456', 'phone', '123-456'],
        ['11a', 'alphanumeric', ''],
    ] as const)('fits %s to %s as %s', (value, preset, expected) => {
        expect(applyMaskTemplate(value, INPUT_MASKS[preset].template)).toBe(expected);
    });

    it('takes a custom template', () => {
        expect(applyMaskTemplate('1226', '99/99')).toBe('12/26');
    });
});

describeBehaviors(spec, {
    formats: async () => {
        const user = userEvent.setup();
        const values: string[] = [];
        render(<Masked onValue={(value) => values.push(value)} />);

        await user.type(input(), '123456789');

        expect(input()).toHaveValue('123 45 6789');
        expect(values.at(-1)).toBe('123 45 6789');
    },
    'filters-keys': async () => {
        const user = userEvent.setup();
        render(<Masked />);

        await user.type(input(), '12a3');

        expect(input()).toHaveValue('123');
    },
    'shows-mask': async () => {
        const user = userEvent.setup();
        render(<Masked />);

        expect(maskEl()).toHaveAttribute('aria-hidden', 'true');
        expect(maskEl()).toHaveTextContent('___ __ ____');

        await user.type(input(), '1234');

        expect(maskEl()?.querySelector('[data-typed]')).toHaveTextContent('123 4');
        expect(maskEl()?.textContent?.slice('123 4'.length)).toBe('_ ____');
        expect(input()).toHaveAttribute('placeholder', ' ');
    },
    'input-mode': () => {
        render(<Masked />);

        expect(input()).toHaveAttribute('inputmode', 'numeric');
        expect(input()).toHaveAttribute('maxlength', '11');
    },
    'backspace-literal': async () => {
        const user = userEvent.setup();
        render(<Masked mask="phone" />);

        await user.type(input(), '1234567');
        expect(input()).toHaveValue('123-456-7');

        // Backspace right after the first "-" deletes only it, and it stays deleted.
        await user.type(input(), '{Backspace}', { initialSelectionStart: 4, initialSelectionEnd: 4 });
        expect(input()).toHaveValue('123456-7');
    },
    'axe-clean': hasNoBasicA11yIssues(<Masked />),
});
