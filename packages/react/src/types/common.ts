/**
 * There are no barrel files for this repository.
 *
 * Components should be imported directly like "import { Txt } from
 *
 * @ptrn/react/Txt".
 */

import { IconName } from '@ptrn/icons';
import {
    JSX,
    JSXElementConstructor,
    ReactNode,
    ComponentPropsWithoutRef,
    AriaRole,
    ChangeEvent,
    KeyboardEvent,
    CSSProperties,
} from 'react';

/** The alert types. 'info' is the same as 'informational', the name USWDS, Tag and AvatarGroup use. */
export type AlertVariant = 'error' | 'info' | 'informational' | 'success' | 'warning';

/** Reads 'info' as 'informational', so either name works on every alert. */
export const alertVariant = <V extends string>(variant: V) =>
    (variant === 'info' ? 'informational' : variant) as Exclude<V, 'info'>;

/** Sets a ref to the given element. */
export type SetRef<T> = (instance: T | null) => void;

export type ElementProps<
    P extends Record<string, unknown>,
    E extends JSXElementConstructor<unknown> | keyof JSX.IntrinsicElements,
    O extends string = '',
> = Omit<ComponentPropsWithoutRef<E>, O | keyof P> & P;

export type ElementConstructorProps<
    E extends JSXElementConstructor<unknown> | keyof JSX.IntrinsicElements,
    O extends string = '',
> = Omit<ComponentPropsWithoutRef<E>, O>;

export type CSSVariables = `--${string}`;

export type CSSWithVariables = CSSProperties | (CSSProperties & { [key in CSSVariables]: unknown });

export type DataProps = Record<`data-${string}`, string>;

/** A heading level, as a number: every component with a heading takes it this way (headingLevel={3}). */
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

export type ButtonSize = 'large' | 'medium' | 'small' | 'x-small';

/** The name of an icon in the ptrn icon library. */
export type PtrnIcon = IconName;

export type CallToActionButton = {
    /**
     * The label of the call to action button.
     *
     * @required
     */
    label: string;
    /**
     * The callback function for the call to action button.
     *
     * @required
     */
    onClick: () => void;
    /** The size of the call to action button. */
    size?: ButtonSize;
};

export type CommonPropsLibrary = {
    /**
     * Indicates that the element is in an invalid state and displays the error theme.
     *
     * If set to true, an accompanying error message should be provided.
     *
     * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid
     *
     * @default false
     */
    invalid?: boolean;
    /**
     * The id of the element. If not provided one will be generated.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/id
     */
    id?: string;
    /**
     * Marks the element as active and displays active state theme.
     *
     * @default false
     */
    active?: boolean;
    /**
     * The content of the element.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The size of the element.
     *
     * @default medium
     */
    size?: 'large' | 'medium' | 'small';
    /**
     * Determines if the element is required.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/required
     *
     * @default false
     */
    required?: boolean;
    /**
     * Determines if the element is disabled.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/disabled
     *
     * @default false
     */
    disabled?: boolean;
    /**
     * Determines if the element is readonly.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly
     *
     * @default false
     */
    readOnly?: boolean;
    /**
     * The name of the control, submitted with its value as part of the form data.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#name
     *
     * @required
     */
    name: string;
    /**
     * The value of the control.
     *
     * @required
     */
    optionValue?: string;
    /**
     * The aria-label for the element.
     *
     * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label
     */
    'aria-label'?: string;
    /** Identifies the parent component. Helps with styling, debugging and testing. */
    owner?: string;
    /**
     * The role of the element.
     *
     * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles
     *
     * @type string
     */
    role?: AriaRole;
    /**
     * Inline styles to apply to the element.
     *
     * Custom properties can be passed as well.
     *
     * https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/style
     */
    style?: CSSWithVariables;
};

export type CommonProps<K extends keyof CommonPropsLibrary> = Pick<CommonPropsLibrary, K>;

export type RequiredCommonProps<K extends keyof CommonPropsLibrary> = Required<Pick<CommonPropsLibrary, K>>;

/** The common properties for all input control components, such as Input, TextArea and Select. */
export type FieldControlProps<
    ValueType = string,
    ChangeContext = ChangeEvent<HTMLElement> | KeyboardEvent | undefined,
> = CommonProps<'aria-label' | 'disabled' | 'id' | 'invalid' | 'name' | 'readOnly' | 'required'> & {
    /**
     * The value of the field control.
     *
     * @required
     */
    value: ValueType | undefined;
    /**
     * The function to call when the value changes.
     *
     * @param next The new value, to pass back as `value`.
     * @required
     */
    onChange: (next: ValueType | undefined, event?: ChangeContext) => void;
    /**
     * The aria-describedby attribute for the field control.
     *
     * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby
     */
    'aria-describedby'?: string;
    /**
     * The aria-errormessage attribute for the field control.
     *
     * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-errormessage
     */
    'aria-errormessage'?: string;
};
