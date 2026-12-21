import '@ptrn/web/Input';
import { InputProps } from '@ptrn/react/Input';
import { ComponentType, ReactNode } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import {
    Attributes,
    defined,
    elementHtml,
    escapeHtml,
    fieldAttributes,
    flag,
    requirementsScript,
    useElementEvent,
    withRequirements,
    USAGE_DESCRIPTION,
} from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnInput = 'ptrn-input' as unknown as ComponentType<any>;

type DemoProps = Partial<InputProps> & { leading?: ReactNode; trailing?: ReactNode };

/**
 * The React props as attributes. `showClearButton` (default true) is inverted to `hide-clear-button`. The demo's
 * `label` and `description` are not Input props (the React demo ignores them), so they stay out and both tabs look the
 * same.
 */
const inputAttributes = (props: DemoProps): Attributes => ({
    ...fieldAttributes(props),
    value: props.value === undefined || props.value === '' ? undefined : String(props.value),
    placeholder: props.placeholder || undefined,
    type: props.type && props.type !== 'text' ? props.type : undefined,
    autocomplete: props.autoComplete && props.autoComplete !== 'off' ? props.autoComplete : undefined,
    'hide-clear-button': flag(props.showClearButton === false),
    maxlength: typeof props.maxLength === 'number' ? props.maxLength : undefined,
    'show-character-count': flag(props.showCharacterCount),
    'requirements-heading': props.requirements?.length ? props.requirementsHeading || undefined : undefined,
    // A preset name; a custom template is written as the template itself.
    mask:
        typeof props.mask === 'string'
            ? props.mask
            : props.mask && 'template' in props.mask
              ? props.mask.template
              : undefined,
});

const slotText = (node: ReactNode) => (typeof node === 'string' || typeof node === 'number' ? String(node) : '');

/** The React demo state (the props table) rendered as the element; typing updates the state as onChange does. */
function InputWc(props: DemoProps) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    return (
        <PtrnInput {...defined(inputAttributes(props))} ref={withRequirements(ref, props.requirements)}>
            {props.leading ? <span slot="leading">{props.leading}</span> : null}
            {props.trailing ? <span slot="trailing">{props.trailing}</span> : null}
        </PtrnInput>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function inputToHtml(props: Record<string, unknown>) {
    const { leading, trailing } = props as DemoProps;
    const inner = [
        slotText(leading) && `<span slot="leading">${escapeHtml(slotText(leading))}</span>`,
        slotText(trailing) && `<span slot="trailing">${escapeHtml(slotText(trailing))}</span>`,
    ]
        .filter(Boolean)
        .join('\n');
    return (
        elementHtml('ptrn-input', inputAttributes(props as DemoProps), inner) +
        requirementsScript('ptrn-input', (props as DemoProps).requirements)
    );
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form style="width: 320px">
    <ptrn-input label="Project name" helper-text="Use a short name your team will recognize." name="example-name"></ptrn-input>
</form>

<script type="module">
    document.querySelector('ptrn-input').addEventListener('ptrn-change', (event) => console.log(event.detail.value));
</script>`;

export const inputWc: WebComponentDemo = {
    tag: 'ptrn-input',
    usage: USAGE,
    usageDescription: USAGE_DESCRIPTION,
    Wrapper: InputWc,
    toHtml: inputToHtml,
};
