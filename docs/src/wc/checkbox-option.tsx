import '@ptrn/web/CheckboxOption';
import { CheckboxOptionProps } from '@ptrn/react/CheckboxOption';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { checkboxAttributes } from 'src/wc/checkbox';
import { attrs, flag } from 'src/wc/demo-html';
import { useChange } from 'src/wc/switch';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnCheckboxOption = 'ptrn-checkbox-option' as unknown as ComponentType<any>;

/** The React demo state rendered as the element. */
function CheckboxOptionWc({ description, label, onChange, style, ...props }: Partial<CheckboxOptionProps>) {
    const ref = useChange(onChange);
    const attributes = Object.fromEntries(
        Object.entries(checkboxAttributes(props)).map(([key, value]) => [
            key,
            typeof value === 'boolean' ? flag(value) : value || undefined,
        ]),
    );
    return (
        <PtrnCheckboxOption
            {...attributes}
            description={description || undefined}
            label={label}
            ref={ref}
            style={style}
        />
    );
}

/** The markup a Web Component user writes for the current demo state. */
function checkboxOptionToHtml(props: Partial<CheckboxOptionProps>) {
    const attributes = attrs({ label: props.label, description: props.description, ...checkboxAttributes(props) });
    return `<ptrn-checkbox-option${attributes}></ptrn-checkbox-option>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form>
    <ptrn-checkbox-option
        label="Subscribe to the newsletter"
        description="One email a week. You can unsubscribe at any time."
        name="newsletter"
        value="subscribed"
    ></ptrn-checkbox-option>
</form>`;

export const checkboxOptionWc: WebComponentDemo = {
    tag: 'ptrn-checkbox-option',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The whole row toggles the checkbox; it fires `ptrn-change` and `change`, and in a form submits `value` under `name` while checked.',
    Wrapper: CheckboxOptionWc,
    toHtml: (props) => checkboxOptionToHtml(props as Partial<CheckboxOptionProps>),
};
