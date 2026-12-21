import '@ptrn/web/Input';
import '@ptrn/web/Password';
import { ComponentType, useState } from 'react';
import {
    defined,
    elementHtml,
    requirementsScript,
    useElementEvent,
    withRequirements,
    USAGE_DESCRIPTION,
} from 'src/wc/field-demo';
import { SCRIPT } from 'src/wc/field-wrapper';
import { WebComponentDemo } from 'src/wc/types';

const PtrnInput = 'ptrn-input' as unknown as ComponentType<any>;
const PtrnPassword = 'ptrn-password' as unknown as ComponentType<any>;
type Requirement = { label: string; test: RegExp | string | ((value: string) => boolean) };

const GRID = { display: 'grid', gap: 24 } as const;

const PASSWORD_REQUIREMENTS: Requirement[] = [
    { label: 'At least 12 characters', test: '^.{12,}$' },
    { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
];

type ChecklistProps = {
    heading?: string;
    requirements?: Requirement[];
    value?: string;
    onChange?: (value: string) => void;
};

/** The ValidationChecklist demo: the checklist under a `ptrn-input` and a `ptrn-password`, both with `requirements`. */
function ValidationChecklistWc({ heading, requirements, value, onChange }: ChecklistProps) {
    const [password, setPassword] = useState('garden');
    const inputRef = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        onChange?.(event.detail.value),
    );
    const passwordRef = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        setPassword(event.detail.value),
    );
    return (
        <div style={GRID}>
            <PtrnInput
                {...defined({ label: 'Code', name: 'code', value: value || undefined })}
                ref={withRequirements(inputRef, requirements)}
                requirements-heading={heading || undefined}
            />
            <PtrnPassword
                autocomplete="new-password"
                label="Create a password"
                name="new-password"
                ref={withRequirements(passwordRef, PASSWORD_REQUIREMENTS)}
                requirements-heading="Your password must have"
                value={password}
            />
        </div>
    );
}

function validationChecklistToHtml(props: Record<string, unknown>) {
    const { heading, requirements, value } = props as ChecklistProps;
    return (
        elementHtml('ptrn-input', {
            label: 'Code',
            name: 'code',
            value: value || undefined,
            'requirements-heading': heading || undefined,
        }) + requirementsScript('ptrn-input', requirements)
    );
}

export const validationChecklistWc: WebComponentDemo = {
    tag: 'ptrn-input',
    usage: `${SCRIPT}

<form style="width: 320px; display: grid; gap: 24px">
    <ptrn-input id="code" label="Code" name="code" requirements-heading="Code requirements"></ptrn-input>
    <ptrn-password id="new-password" label="Create a password" name="new-password" autocomplete="new-password" requirements-heading="Your password must have"></ptrn-password>
</form>

<script type="module">
    // Requirements hold patterns or functions, so they are a property, not an attribute.
    document.querySelector('#code').requirements = [
        { label: 'Use at least one uppercase character', test: '[A-Z]' },
        { label: 'Use at least one number', test: '\\\\d' },
    ];
    document.querySelector('#new-password').requirements = [
        { label: 'At least 12 characters', test: '^.{12,}$' },
        { label: 'One uppercase and one lowercase letter', test: '(?=.*[a-z])(?=.*[A-Z])' },
    ];
</script>`,
    usageDescription: `${USAGE_DESCRIPTION} ValidationChecklist has no element of its own: \`ptrn-input\` and \`ptrn-password\` show it from their \`requirements\` property, with \`requirements-heading\` above it. It never marks the field invalid.`,
    Wrapper: ValidationChecklistWc,
    toHtml: validationChecklistToHtml,
};
