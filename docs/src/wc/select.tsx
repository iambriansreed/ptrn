import '@ptrn/web/Avatar';
import '@ptrn/web/Select';
import '@ptrn/web/Tag';
import { Avatar } from '@ptrn/react/Avatar';
import { SelectOption, SelectProps } from '@ptrn/react/Select';
import { Tag } from '@ptrn/react/Tag';
import { ComponentType, isValidElement, ReactElement, ReactNode, useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnAvatar = 'ptrn-avatar' as unknown as ComponentType<any>;
const PtrnSelect = 'ptrn-select' as unknown as ComponentType<any>;
const PtrnSelectItem = 'ptrn-select-item' as unknown as ComponentType<any>;
const PtrnTag = 'ptrn-tag' as unknown as ComponentType<any>;

type DemoProps = Partial<SelectProps>;

/**
 * The presets' leading and trailing content (React Tag, Avatar and text), as the elements: the select copies an
 * option's slotted content into its shadow root, where the React components' page styles do not reach.
 */
function asElement(node: ReactNode): ReactNode {
    if (!isValidElement(node)) return node;
    const props = node.props as Record<string, unknown>;
    if (node.type === Tag) return <PtrnTag color={props.color} label={props.label} size={props.size} />;
    if (node.type === Avatar) return <PtrnAvatar name={props.name} size={props.size} />;
    return node;
}

const slotHtml = (node: ReactNode, slot: string) => {
    const element = asElement(node);
    return isValidElement(element)
        ? `<span slot="${slot}">${renderToStaticMarkup(element as ReactElement)}</span>`
        : '';
};

/** The attributes of `ptrn-select` for the demo state. */
const selectAttributes = (props: DemoProps) => ({
    'aria-label': props['aria-label'],
    name: props.name,
    value: props.value || undefined,
    placeholder: props.placeholder,
    size: props.size && props.size !== 'medium' ? props.size : undefined,
    'scroll-limit': props.scrollLimit,
    'menu-width': props.menuWidth || undefined,
    native: !!props.native,
    disabled: !!props.disabled,
    readonly: !!props.readOnly,
    invalid: !!props.invalid,
    required: !!props.required,
});

/** The React demo state rendered as the elements; `ptrn-change` calls the demo's `onChange`, as React's does. */
function SelectWc(props: DemoProps) {
    const ref = useRef<HTMLElement>(null);
    const { options = [], onChange } = props;
    const attributes = selectAttributes(props);

    useEffect(() => {
        const element = ref.current;
        if (!element || !onChange) return undefined;
        const listener = (event: Event) => onChange((event as CustomEvent<{ value: string }>).detail.value);
        element.addEventListener('ptrn-change', listener);
        return () => element.removeEventListener('ptrn-change', listener);
    }, [onChange]);

    return (
        <PtrnSelect
            aria-label={attributes['aria-label']}
            disabled={flag(attributes.disabled)}
            invalid={flag(attributes.invalid)}
            menu-width={attributes['menu-width']}
            name={attributes.name}
            placeholder={attributes.placeholder}
            readonly={flag(attributes.readonly)}
            ref={ref}
            required={flag(attributes.required)}
            scroll-limit={attributes['scroll-limit']}
            size={attributes.size}
            value={props.value ?? ''}
        >
            {options.map((option: SelectOption, index) => (
                <PtrnSelectItem
                    disabled={flag(option.disabled)}
                    key={`${option.value}-${index}`}
                    label={option.label}
                    sub-text={option.subText || undefined}
                    value={option.value}
                >
                    {option.leading && <span slot="leading">{asElement(option.leading)}</span>}
                    {option.trailing && <span slot="trailing">{asElement(option.trailing)}</span>}
                </PtrnSelectItem>
            ))}
        </PtrnSelect>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function selectToHtml(props: Record<string, unknown>) {
    const demo = props as DemoProps;
    const items = (demo.options ?? [])
        .map((option: SelectOption) => {
            const inner = [slotHtml(option.leading, 'leading'), slotHtml(option.trailing, 'trailing')]
                .filter(Boolean)
                .join('');
            return `<ptrn-select-item${attrs({
                value: option.value,
                label: option.label,
                'sub-text': option.subText,
                disabled: !!option.disabled,
            })}>${inner}</ptrn-select-item>`;
        })
        .join('\n');
    return `<ptrn-select${attrs(selectAttributes(demo))}>\n${items}\n</ptrn-select>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<div style="width: 320px">
    <ptrn-select
        label="Select an option"
        helper-text="You can change this later."
        name="example-select"
        placeholder="Select an option"
        scroll-limit="5"
    >
        <ptrn-select-item value="1" label="Option 1"></ptrn-select-item>
        <ptrn-select-item value="2" label="Option 2"></ptrn-select-item>
        <ptrn-select-item value="3" label="Option 3"></ptrn-select-item>
        <ptrn-select-item value="4" label="Option 4"></ptrn-select-item>
        <ptrn-select-item value="5" label="Option 5"></ptrn-select-item>
        <ptrn-select-item value="6" label="Option 6"></ptrn-select-item>
    </ptrn-select>
</div>`;

export const selectWc: WebComponentDemo = {
    tag: 'ptrn-select',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Choosing an option sets `value` and fires `ptrn-change`; the element submits `name` and `value` with its form. `label`, `helper-text` and `error-message` draw the field around it.',
    Wrapper: SelectWc,
    toHtml: selectToHtml,
};
