import '@ptrn/web/InputPhone';
import { InputPhoneProps } from '@ptrn/react/InputPhone';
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

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnInputPhone = 'ptrn-input-phone' as unknown as ComponentType<any>;

type ChangeDetail = { value: string; countryCode: Parameters<InputPhoneProps['onChange']>[1] };

/**
 * The React props as attributes; `initialCountryCode` is `country-code`. The element has no flags of its own, so
 * `showFlags` has no attribute: its `renderFlag` JavaScript property draws them.
 */
const inputPhoneAttributes = (props: Partial<InputPhoneProps>): Attributes => ({
    ...fieldAttributes(props),
    value: props.value || undefined,
    'country-code': props.initialCountryCode || undefined,
    'disable-formatting': flag(props.disableFormatting),
    international: flag(props.international),
    'scroll-limit': typeof props.scrollLimit === 'number' && props.scrollLimit !== 5 ? props.scrollLimit : undefined,
});

/** The React demo state (the props table) rendered as the element; typing updates the state as onChange does. */
function InputPhoneWc(props: Partial<InputPhoneProps>) {
    const ref = useElementEvent<CustomEvent<ChangeDetail>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value, event.detail.countryCode),
    );
    return <PtrnInputPhone {...defined(inputPhoneAttributes(props))} ref={ref} />;
}

/** The markup a Web Component user writes for the current demo state. */
const inputPhoneToHtml = (props: Record<string, unknown>) =>
    elementHtml('ptrn-input-phone', inputPhoneAttributes(props as Partial<InputPhoneProps>));

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form style="width: 320px">
    <ptrn-input-phone
        label="Phone number"
        helper-text="Include the area code."
        country-code="US"
        international
        name="example-name"
    ></ptrn-input-phone>
</form>

<script type="module">
    const phone = document.querySelector('ptrn-input-phone');
    phone.addEventListener('ptrn-change', (event) => console.log(event.detail.value, event.detail.countryCode));
    // Optional: shown beside each country, such as a flag image. Any string, node or Lit template; here, the country code.
    phone.renderFlag = (code) => code;
</script>`;

export const inputPhoneWc: WebComponentDemo = {
    tag: 'ptrn-input-phone',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} The form receives the number under \`name\` and the country under \`<name>-country-code\`.`,
    Wrapper: InputPhoneWc,
    toHtml: inputPhoneToHtml,
};
