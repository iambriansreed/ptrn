import '@ptrn/web/Checkbox';
import { CheckboxProps } from '@ptrn/react/Checkbox';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { useChange } from 'src/wc/switch';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnCheckbox = 'ptrn-checkbox' as unknown as ComponentType<any>;

/** The checkbox attributes of a demo state, shared by the option demos. */
export const checkboxAttributes = (props: Partial<CheckboxProps>) => ({
    name: props.name,
    value: props.value,
    checked: !!props.checked,
    indeterminate: !!props.indeterminate,
    disabled: !!props.disabled,
    invalid: !!props.invalid,
    required: !!props.required,
});

/** The React demo state rendered as the element. */
function CheckboxWc({ 'aria-label': ariaLabel, id, onChange, ...props }: Partial<CheckboxProps>) {
    const ref = useChange(onChange);
    const attributes = Object.fromEntries(
        Object.entries(checkboxAttributes(props)).map(([key, value]) => [
            key,
            typeof value === 'boolean' ? flag(value) : value || undefined,
        ]),
    );
    return <PtrnCheckbox {...attributes} aria-label={ariaLabel || undefined} id={id} ref={ref} />;
}

/** The markup a Web Component user writes for the current demo state. */
function checkboxToHtml(props: Partial<CheckboxProps>) {
    return `<ptrn-checkbox${attrs({ 'aria-label': props['aria-label'], ...checkboxAttributes(props) })}></ptrn-checkbox>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form>
    <label style="display: flex; gap: var(--usa-spacing-1); align-items: center">
        <ptrn-checkbox name="terms" value="accepted" required></ptrn-checkbox>
        I accept the terms
    </label>
</form>`;

export const checkboxWc: WebComponentDemo = {
    tag: 'ptrn-checkbox',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Label the checkbox with a `<label>` or aria-label. It keeps its own state, fires `ptrn-change` and `change`, and in a form submits `value` under `name` while checked.',
    Wrapper: CheckboxWc,
    toHtml: (props) => checkboxToHtml(props as Partial<CheckboxProps>),
};
