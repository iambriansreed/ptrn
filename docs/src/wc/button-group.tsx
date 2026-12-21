import '@ptrn/web/Button';
import '@ptrn/web/ButtonGroup';
import { ButtonProps } from '@ptrn/react/Button';
import { ButtonGroupProps } from '@ptrn/react/ButtonGroup';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnButtonGroup = 'ptrn-button-group' as unknown as ComponentType<any>;
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const groupAttributes = ({ variant, width, align, docked }: Partial<ButtonGroupProps>) => ({
    variant: variant && variant !== 'default' ? variant : undefined,
    width: width && width !== 'hug' ? width : undefined,
    align: align && align !== 'start' ? align : undefined,
    docked: docked ? '' : undefined,
});

const buttonAttributes = ({ variant, size, disabled }: Partial<ButtonProps>) => ({
    variant: variant && variant !== 'primary' ? variant : undefined,
    size: size && size !== 'medium' ? size : undefined,
    disabled: disabled ? '' : undefined,
});

const toAttrs = (attrs: Record<string, string | undefined>) =>
    Object.entries(attrs)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${escape(value!)}"`))
        .join('');

/** The React demo state (the props table) rendered as the elements. */
function ButtonGroupWc({ buttons = [], ...props }: Partial<ButtonGroupProps>) {
    // The same frame as the React demo: a docked group pins to the bottom of a short box, not of the page.
    const frame = props.docked
        ? { width: '100%', height: '200px', transform: 'translateZ(0)', overflow: 'hidden' }
        : { width: '100%' };
    return (
        <div style={frame}>
            <PtrnButtonGroup {...groupAttributes(props)}>
                {buttons.map((button, index) => (
                    <PtrnButton key={index} {...buttonAttributes(button)}>
                        {button.label}
                    </PtrnButton>
                ))}
            </PtrnButtonGroup>
        </div>
    );
}

/** The HTML a Web Component user writes for the current demo state. */
function buttonGroupToHtml({ buttons = [], ...props }: Partial<ButtonGroupProps>) {
    const children = buttons
        .map((button) => `    <ptrn-button${toAttrs(buttonAttributes(button))}>${escape(button.label)}</ptrn-button>`)
        .join('\n');
    return `<ptrn-button-group${toAttrs(groupAttributes(props))}>\n${children}\n</ptrn-button-group>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-button-group>
    <ptrn-button variant="secondary">Back</ptrn-button>
    <ptrn-button>Continue</ptrn-button>
</ptrn-button-group>`;

export const buttonGroupWc: WebComponentDemo = {
    tag: 'ptrn-button-group',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the CDN as shown, or run `npm install @ptrn/web` and import the components you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The element is the list: put `ptrn-button` elements in it, one per action.',
    Wrapper: ButtonGroupWc,
    toHtml: (props) => buttonGroupToHtml(props as Partial<ButtonGroupProps>),
};
