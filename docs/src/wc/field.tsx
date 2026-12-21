import '@ptrn/web/Input';
import { ComponentType } from 'react';
import { defined, elementHtml, useElementEvent, USAGE_DESCRIPTION } from 'src/wc/field-demo';
import { SCRIPT } from 'src/wc/field-wrapper';
import { WebComponentDemo } from 'src/wc/types';

const PtrnInput = 'ptrn-input' as unknown as ComponentType<any>;

type FieldDemoProps = { value?: string; onChange?: (value: string) => void };

const FIELD_ATTRIBUTES = {
    label: 'Project name',
    'helper-text': 'Use a short name your team will recognize.',
    'error-message': 'Enter a project name.',
    name: 'project-name',
};

/** The Field demo: a `ptrn-input` that renders its own label, helper text and error. */
function FieldWc({ value, onChange }: FieldDemoProps) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        onChange?.(event.detail.value),
    );
    return <PtrnInput {...defined({ ...FIELD_ATTRIBUTES, value: value || undefined })} invalid="" ref={ref} />;
}

export const fieldWc: WebComponentDemo = {
    tag: 'ptrn-input',
    usage: `${SCRIPT}

<form style="width: 320px">
    <ptrn-input label="Project name" helper-text="Use a short name your team will recognize." name="project-name"></ptrn-input>
</form>`,
    usageDescription: `${USAGE_DESCRIPTION} Field has no element of its own: every form control renders its field from \`label\`, \`helper-text\`, \`error-message\` and \`label-trailing\`, in its own shadow root, because a label outside the element cannot name the control inside it.`,
    Wrapper: FieldWc,
    toHtml: (props) =>
        elementHtml('ptrn-input', {
            ...FIELD_ATTRIBUTES,
            value: (props as FieldDemoProps).value || undefined,
            invalid: '',
        }),
};
