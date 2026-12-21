import '@ptrn/web/Password';
import { PasswordProps } from '@ptrn/react/Password';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import {
    Attributes,
    defined,
    elementHtml,
    fieldAttributes,
    requirementsScript,
    useElementEvent,
    withRequirements,
    USAGE_DESCRIPTION,
} from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnPassword = 'ptrn-password' as unknown as ComponentType<any>;

const passwordAttributes = (props: Partial<PasswordProps>): Attributes => ({
    ...fieldAttributes(props),
    value: props.value || undefined,
    autocomplete: props.autoComplete && props.autoComplete !== 'current-password' ? props.autoComplete : undefined,
    'requirements-heading': props.requirements?.length ? props.requirementsHeading || undefined : undefined,
});

/** The React demo state (the props table) rendered as the element; typing updates the state as onChange does. */
function PasswordWc(props: Partial<PasswordProps>) {
    const ref = useElementEvent<CustomEvent<{ value: string }>>('ptrn-change', (event) =>
        props.onChange?.(event.detail.value),
    );
    return <PtrnPassword {...defined(passwordAttributes(props))} ref={withRequirements(ref, props.requirements)} />;
}

/** The markup a Web Component user writes for the current demo state. */
const passwordToHtml = (props: Record<string, unknown>) =>
    elementHtml('ptrn-password', passwordAttributes(props as Partial<PasswordProps>)) +
    requirementsScript('ptrn-password', (props as Partial<PasswordProps>).requirements);

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form style="width: 320px">
    <ptrn-password
        label="Password"
        helper-text="Use at least 12 characters."
        name="password"
    ></ptrn-password>
</form>`;

export const passwordWc: WebComponentDemo = {
    tag: 'ptrn-password',
    usage: USAGE,
    usageDescription: USAGE_DESCRIPTION,
    Wrapper: PasswordWc,
    toHtml: passwordToHtml,
};
