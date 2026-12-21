import { version as webVersion } from '../../../packages/web/package.json';
import { checkboxGroupToHtml, CheckboxGroupWc } from 'src/wc/checkbox-group';
import { USAGE_DESCRIPTION } from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form style="width: 320px">
    <ptrn-checkbox-group label="Toppings" helper-text="Choose any you like." name="toppings" select-all required>
        <ptrn-checkbox-group-item value="cheese" label="Cheese" checked></ptrn-checkbox-group-item>
        <ptrn-checkbox-group-item value="olives" label="Olives" description="Black or green"></ptrn-checkbox-group-item>
        <ptrn-checkbox-group-item value="peppers" label="Peppers"></ptrn-checkbox-group-item>
    </ptrn-checkbox-group>
</form>`;

/**
 * CheckboxGroupField has no element of its own: `ptrn-checkbox-group` with a `label` renders the field (a fieldset
 * named by its legend, the helper text or the error), as every `@ptrn/web` form control does.
 */
export const checkboxGroupFieldWc: WebComponentDemo = {
    tag: 'ptrn-checkbox-group',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} CheckboxGroupField is \`ptrn-checkbox-group\` with a \`label\`: the group renders the fieldset, its legend and the helper text or error itself.`,
    Wrapper: CheckboxGroupWc,
    toHtml: checkboxGroupToHtml,
};
