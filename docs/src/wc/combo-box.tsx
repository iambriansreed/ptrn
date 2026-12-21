import '@ptrn/web/ComboBox';
import { ComboBoxOption, ComboBoxProps } from '@ptrn/react/ComboBox';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { escapeAttr, flag } from 'src/wc/demo-html';
import {
    Attributes,
    defined,
    elementHtml,
    escapeHtml,
    fieldAttributes,
    useElementEvent,
    USAGE_DESCRIPTION,
} from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnComboBox = 'ptrn-combo-box' as unknown as ComponentType<any>;

type DemoProps = Partial<ComboBoxProps>;

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

/** The React props as attributes; `options` become `<option>` children, as in the select USWDS enhances. */
const comboBoxAttributes = (props: DemoProps): Attributes => ({
    ...fieldAttributes(props),
    value: text(props.value),
    placeholder: text(props.placeholder),
    'disable-filtering': flag(props.disableFiltering),
    'scroll-limit': typeof props.scrollLimit === 'number' && props.scrollLimit !== 6 ? props.scrollLimit : undefined,
});

const options = (value: unknown) => (Array.isArray(value) ? (value as ComboBoxOption[]) : []);

/** The React demo state rendered as the element; choosing an option updates the state as onChange does. */
function ComboBoxWc(props: DemoProps) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value || undefined),
    );
    return (
        <PtrnComboBox {...defined(comboBoxAttributes(props))} ref={ref}>
            {options(props.options).map((option) => (
                <option disabled={option.disabled} key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </PtrnComboBox>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function comboBoxToHtml(props: Record<string, unknown>) {
    const inner = options(props.options)
        .map(
            (option) =>
                `<option value="${escapeAttr(option.value)}"${option.disabled ? ' disabled' : ''}>${escapeHtml(option.label)}</option>`,
        )
        .join('\n');
    return elementHtml('ptrn-combo-box', comboBoxAttributes(props as DemoProps), inner && `\n${inner}\n`);
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-combo-box label="Select a fruit" name="fruit" style="width: 320px">
    <option value="apple">Apple</option>
    <option value="apricot">Apricot</option>
    <option value="banana">Banana</option>
    <option value="blackberry">Blackberry</option>
    <option value="blueberry">Blueberry</option>
</ptrn-combo-box>

<script type="module">
    document
        .querySelector('ptrn-combo-box')
        .addEventListener('ptrn-change', (event) => console.log(event.detail.value, event.detail.option));
</script>`;

export const comboBoxWc: WebComponentDemo = {
    tag: 'ptrn-combo-box',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} The options are \`<option>\` children, as in the select a USWDS combo box enhances.`,
    Wrapper: ComboBoxWc,
    toHtml: comboBoxToHtml,
};
