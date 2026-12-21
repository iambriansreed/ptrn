import '@ptrn/web/Button';
import '@ptrn/web/Form';
import '@ptrn/web/Input';
import '@ptrn/web/Password';
import '@ptrn/web/Select';
import { FormProps } from '@ptrn/react/Form';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnForm = 'ptrn-form' as unknown as ComponentType<any>;

type Props = Partial<Omit<FormProps, 'children'>> & { template?: 'address' | 'name' | 'sign-in' };

const STATES = [
    ['AL', 'AL - Alabama'],
    ['AK', 'AK - Alaska'],
    ['AZ', 'AZ - Arizona'],
    ['CA', 'CA - California'],
    ['DC', 'DC - District of Columbia'],
    ['NY', 'NY - New York'],
    ['TX', 'TX - Texas'],
];

/** The fields of the USWDS form templates the React presets follow, as the `@ptrn/web` controls. */
const TEMPLATES = {
    'sign-in': `<ptrn-input label="Email address" name="email" type="email" autocomplete="email" required></ptrn-input>
<ptrn-password label="Password" name="password" autocomplete="current-password" required></ptrn-password>
<ptrn-button label="Sign in" type="submit"></ptrn-button>`,
    address: `<ptrn-input label="Street address" name="street" autocomplete="address-line1" required></ptrn-input>
<ptrn-input label="Street address line 2" name="street2" autocomplete="address-line2"></ptrn-input>
<ptrn-input label="City" name="city" autocomplete="address-level2" required></ptrn-input>
<ptrn-select label="State, territory, or military post" name="state" required>
${STATES.map(([value, label]) => `    <ptrn-select-item value="${value}" label="${label}"></ptrn-select-item>`).join('\n')}
</ptrn-select>
<ptrn-input label="ZIP code" name="zip" helper-text="For example, 12345-6789" autocomplete="postal-code" mask="zip" required></ptrn-input>
<ptrn-button label="Save address" type="submit"></ptrn-button>`,
    name: `<ptrn-input label="First or given name" name="given" helper-text="For example, Jose, Darren, or Mai" autocomplete="given-name"></ptrn-input>
<ptrn-input label="Middle name" name="middle" autocomplete="additional-name"></ptrn-input>
<ptrn-input label="Last or family name" name="family" helper-text="For example, Martinez Gonzalez, Gu, or Smith" autocomplete="family-name"></ptrn-input>
<ptrn-button label="Continue" type="submit"></ptrn-button>`,
};

/** `requiredNote` true is the bare attribute; a string is its value. */
const attributes = ({ large, legend, requiredNote }: Props) => ({
    large: !!large,
    legend,
    'required-note': requiredNote === true ? true : requiredNote || undefined,
});

/** The React demo state as a native form around the element, holding the template's fields. */
function FormWc(props: Props) {
    const { large, legend, 'required-note': requiredNote } = attributes(props);
    return (
        <form
            onSubmit={(event) => event.preventDefault()}
            style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
        >
            <PtrnForm
                dangerouslySetInnerHTML={{ __html: TEMPLATES[props.template ?? 'sign-in'] }}
                // A new key re-creates the fields when a preset changes the template, as the React demo remounts.
                key={props.template}
                large={large ? '' : undefined}
                legend={legend}
                required-note={requiredNote === true ? '' : requiredNote}
            />
        </form>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function formToHtml(props: Props) {
    return `<form>\n<ptrn-form${attrs(attributes(props))}>\n${TEMPLATES[props.template ?? 'sign-in']}\n</ptrn-form>\n</form>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form>
    <ptrn-form legend="Access your account">
        ${TEMPLATES['sign-in'].split('\n').join('\n        ')}
    </ptrn-form>
</form>

<script type="module">
    document.querySelector('form').addEventListener('submit', (event) => {
        event.preventDefault();
        console.log(Object.fromEntries(new FormData(event.target)));
    });
</script>`;

export const formWc: WebComponentDemo = {
    tag: 'ptrn-form',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Put `ptrn-form` inside a native `<form>`: the form submits the controls, and the element lays them out and adds the legend and the required note.',
    Wrapper: FormWc,
    toHtml: (props) => formToHtml(props as Props),
};
