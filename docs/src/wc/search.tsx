import '@ptrn/web/Search';
import { SearchOption, SearchProps } from '@ptrn/react/Search';
import { ComponentType, ReactNode } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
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

/** The elements as React components for the demo. */
const PtrnSearch = 'ptrn-search' as unknown as ComponentType<any>;
const PtrnSearchItem = 'ptrn-search-item' as unknown as ComponentType<any>;

type DemoProps = Partial<SearchProps> & { trailing?: ReactNode };

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);
const count = (value: unknown) => (typeof value === 'number' && value > 0 ? value : undefined);

/** The React props as attributes; `items` become `ptrn-search-item` children (their label; see the notes). */
const searchAttributes = (props: DemoProps): Attributes => ({
    ...fieldAttributes(props),
    value: text(props.value),
    placeholder: props.placeholder && props.placeholder !== 'Search' ? props.placeholder : undefined,
    'no-results-message': text(props.noResultsMessage),
    'scroll-limit': count(props.scrollLimit),
    'submit-label': props.submitLabel && props.submitLabel !== 'Search' ? props.submitLabel : undefined,
    'hide-submit-button': props.hideSubmitButton ? '' : undefined,
});

const labels = (items: unknown) =>
    (Array.isArray(items) ? (items as SearchOption[]) : [])
        .map((item) => item?.label)
        .filter((label): label is string => typeof label === 'string' && !!label);

const slotText = (node: ReactNode) => (typeof node === 'string' || typeof node === 'number' ? String(node) : '');

/** The React demo state (the props table) rendered as the elements; typing and choosing update it as onChange does. */
function SearchWc(props: DemoProps) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    return (
        <PtrnSearch {...defined(searchAttributes(props))} ref={ref}>
            {labels(props.items).map((label, index) => (
                <PtrnSearchItem key={`${label}-${index}`} label={label} />
            ))}
            {props.trailing ? <span slot="trailing">{props.trailing}</span> : null}
        </PtrnSearch>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function searchToHtml(props: Record<string, unknown>) {
    const { items, trailing } = props as DemoProps;
    const inner = [
        ...labels(items).map((label) => elementHtml('ptrn-search-item', { label })),
        slotText(trailing) && `<span slot="trailing">${escapeHtml(slotText(trailing))}</span>`,
    ]
        .filter(Boolean)
        .join('\n');
    return elementHtml('ptrn-search', searchAttributes(props as DemoProps), inner && `\n${inner}\n`);
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form action="/search" method="get">
    <ptrn-search aria-label="Search" name="query" style="width: 400px"></ptrn-search>
</form>

<!-- With live results: each result is a child, and the submit button can go. -->
<ptrn-search aria-label="Search desserts" hide-submit-button name="dessert" style="width: 400px">
    <ptrn-search-item label="Apple pie"></ptrn-search-item>
    <ptrn-search-item label="Banana split"></ptrn-search-item>
    <ptrn-search-item label="Cherry tart"></ptrn-search-item>
</ptrn-search>

<script type="module">
    document
        .querySelector('ptrn-search[name="dessert"]')
        .addEventListener('ptrn-change', (event) => console.log(event.detail.value, event.detail.item));
</script>`;

export const searchWc: WebComponentDemo = {
    tag: 'ptrn-search',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} Each result is a \`ptrn-search-item\` child; the search filters them as the user types.`,
    Wrapper: SearchWc,
    toHtml: searchToHtml,
};
