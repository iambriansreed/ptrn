import '@ptrn/web/Input';
import { INPUT_MASKS, InputMaskPreset } from '@ptrn/react/InputMask';
import { ComponentType } from 'react';
import { defined, elementHtml, useElementEvent, USAGE_DESCRIPTION } from 'src/wc/field-demo';
import { SCRIPT } from 'src/wc/field-wrapper';
import { WebComponentDemo } from 'src/wc/types';

const PtrnInput = 'ptrn-input' as unknown as ComponentType<any>;

const MASK_LABELS: Record<InputMaskPreset, string> = {
    phone: 'US telephone number',
    ssn: 'Social Security number',
    zip: 'ZIP code',
    alphanumeric: 'Alphanumeric',
    card: 'Card number',
};

type MaskProps = { mask?: string | { template: string }; value?: string; onChange?: (value: string) => void };

const maskAttributes = ({ mask, value }: MaskProps) => {
    const preset = (typeof mask === 'string' && mask in INPUT_MASKS ? mask : 'ssn') as InputMaskPreset;
    return {
        label: MASK_LABELS[preset],
        'helper-text': INPUT_MASKS[preset].example,
        name: preset,
        mask: typeof mask === 'object' && mask ? mask.template : preset,
        value: value || undefined,
    };
};

/** The InputMask demo: a `ptrn-input` with `mask`. */
function InputMaskWc(props: MaskProps) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    const attributes = maskAttributes(props);
    // A new key re-creates the element when a preset changes the mask, as the React demo remounts.
    return <PtrnInput key={attributes.mask} {...defined(attributes)} ref={ref} />;
}

export const inputMaskWc: WebComponentDemo = {
    tag: 'ptrn-input',
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-input label="Social Security number" helper-text="For example, 123 45 6789" name="ssn" mask="ssn"></ptrn-input>
</form>`,
    usageDescription: `${USAGE_DESCRIPTION} InputMask has no element of its own: \`ptrn-input\` formats as the user types with \`mask\`, a preset name (\`phone\`, \`ssn\`, \`zip\`, \`alphanumeric\`, \`card\`) or a template of \`9\` for a digit, \`A\` for a letter and \`*\` for either.`,
    Wrapper: InputMaskWc,
    toHtml: (props) => elementHtml('ptrn-input', maskAttributes(props as MaskProps)),
};
