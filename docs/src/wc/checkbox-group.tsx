import '@ptrn/web/CheckboxGroup';
import { CheckboxGroupOption, CheckboxGroupProps } from '@ptrn/react/CheckboxGroup';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import {
    Attributes,
    defined,
    elementHtml,
    fieldAttributes,
    flag,
    useElementEvent,
    USAGE_DESCRIPTION,
} from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnCheckboxGroup = 'ptrn-checkbox-group' as unknown as ComponentType<any>;
const PtrnCheckboxGroupItem = 'ptrn-checkbox-group-item' as unknown as ComponentType<any>;

/** The Field props a CheckboxGroupField adds; the same element renders them. */
export type CheckboxGroupDemoProps = Partial<CheckboxGroupProps> & {
    label?: string;
    helperText?: string;
    errorMessage?: string;
    labelTrailing?: string;
};

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

const groupAttributes = (props: CheckboxGroupDemoProps): Attributes => ({
    ...fieldAttributes(props),
    'select-all': flag(props.selectAll),
    'select-all-label': text(props.selectAllProps?.label),
    'select-all-description': text(props.selectAllProps?.description),
    label: text(props.label),
    'helper-text': text(props.helperText),
    'error-message': text(props.errorMessage),
    'label-trailing': text(props.labelTrailing),
});

const itemAttributes = (option: CheckboxGroupOption, value: unknown): Attributes => ({
    value: option.value,
    label: option.label,
    description: text(option.description),
    disabled: flag(option.disabled),
    checked: flag(Array.isArray(value) && value.includes(option.value)),
});

/** The React demo state (the props table) rendered as the elements; toggling updates the state as onChange does. */
export function CheckboxGroupWc(props: CheckboxGroupDemoProps) {
    const ref = useElementEvent<CustomEvent<{ value: string[] }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    const options = Array.isArray(props.options) ? props.options : [];
    return (
        <PtrnCheckboxGroup {...defined(groupAttributes(props))} ref={ref}>
            {options.map((option, index) => (
                <PtrnCheckboxGroupItem
                    key={`${option.value}-${index}`}
                    {...defined(itemAttributes(option, props.value))}
                />
            ))}
        </PtrnCheckboxGroup>
    );
}

/** The markup a Web Component user writes for the current demo state. */
export function checkboxGroupToHtml(props: Record<string, unknown>) {
    const { options, value } = props as CheckboxGroupDemoProps;
    const items = (Array.isArray(options) ? options : [])
        .map((option) => elementHtml('ptrn-checkbox-group-item', itemAttributes(option, value)))
        .join('\n');
    return elementHtml(
        'ptrn-checkbox-group',
        groupAttributes(props as CheckboxGroupDemoProps),
        items && `\n${items}\n`,
    );
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form>
    <ptrn-checkbox-group aria-label="Options" name="options" select-all>
        <ptrn-checkbox-group-item value="option1" label="Option 1" checked></ptrn-checkbox-group-item>
        <ptrn-checkbox-group-item value="option2" label="Option 2"></ptrn-checkbox-group-item>
        <ptrn-checkbox-group-item value="option3" label="Option 3"></ptrn-checkbox-group-item>
    </ptrn-checkbox-group>
</form>`;

export const checkboxGroupWc: WebComponentDemo = {
    tag: 'ptrn-checkbox-group',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} Each option is a \`ptrn-checkbox-group-item\` child, and its \`checked\` attribute is the starting value; the \`value\` property reads and sets the checked values as an array.`,
    Wrapper: CheckboxGroupWc,
    toHtml: checkboxGroupToHtml,
};
