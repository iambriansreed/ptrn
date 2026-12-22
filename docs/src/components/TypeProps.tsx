import { TypePropertyDemo, TypePropertyDemoWithControls } from '@ptrn/react/utils/demo';
import { useMemo } from 'react';
import { PropList } from 'components/PropList';
import { TypePropControl } from 'components/TypePropControl';
import { PROPERTY_NAME_CUSTOM_SORT } from 'src/config';

const hasPropTypeControl = (prop: TypePropertyDemo) => {
    const type = prop.exampleType || prop.type;

    return Boolean(
        type === 'icon' ||
        type === 'multiline' ||
        type === 'string' ||
        type === 'string,boolean' ||
        type === 'number' ||
        type === 'boolean' ||
        (Array.isArray(type) && type.join() === 'string,boolean') ||
        prop.options,
    );
};

/**
 * Where a prop name sorts: a name in PROPERTY_NAME_CUSTOM_SORT sorts at its group's first name, in the group's order,
 * and any other name alphabetically. Keeping the group together is what makes this a strict order: comparing a group's
 * names by the group and every other pair alphabetically went in a circle (variant before width before height, but
 * height before label before width), so the result hung on the order the rows came in, which differed between the
 * prerender and the browser.
 *
 * @param name - The prop name.
 * @returns The name to sort by, and the position within its group.
 */
const sortName = (name: string): [string, number] => {
    const group = PROPERTY_NAME_CUSTOM_SORT.find((names) => names.includes(name));
    return group ? [group[0], group.indexOf(name)] : [name, 0];
};

/**
 * The members of a type: one per member of a union, at its top level only so a function's or a generic's own unions
 * stay whole, with string literals unquoted the way a literal union's options show. `'tel-national' | 'off' | string`
 * has three members.
 */
const typeMembers = (type: string): string[] => {
    const members: string[] = [];
    let depth = 0;
    let quote = '';
    let start = 0;
    for (let i = 0; i < type.length; i += 1) {
        const char = type[i];
        if (quote) {
            if (char === quote) quote = '';
        } else if (char === "'" || char === '"') quote = char;
        else if ('([{<'.includes(char)) depth += 1;
        else if (')]}>'.includes(char) && type[i - 1] !== '=') depth -= 1;
        else if (char === '|' && depth === 0) {
            members.push(type.slice(start, i).trim());
            start = i + 1;
        }
    }
    members.push(type.slice(start).trim());
    if (members.length < 2) return [type];
    return members.map((member) => (/^'[^']*'$/.test(member) ? member.slice(1, -1) || '""' : member));
};

const propsWithControls = (prop: TypePropertyDemo) => {
    const nextProp: TypePropertyDemoWithControls = {
        ...prop,
        typeOptions: [],
        haveControl: hasPropTypeControl(prop),
        multiline: prop.type === 'multiline',
        libraryDefault: prop.default,
    };
    if (nextProp.type === 'multiline') nextProp.type = 'string';
    if (nextProp.type === 'string,boolean') nextProp.type = ['string', 'boolean'];

    nextProp.typeOptions = nextProp.type
        ? typeof nextProp.type === 'string'
            ? typeMembers(nextProp.type)
            : nextProp.type
        : nextProp.options;

    return nextProp;
};

export function TypeProps({
    props,
    state,
    onChange,
}: {
    props: TypePropertyDemo[];
    state?: Record<string, any>;
    onChange?: (nextState: Record<string, any>) => void;
}) {
    // Sorted from a fresh copy, so a render never sorts rows an earlier render already sorted.
    const propsWithControl = useMemo(() => {
        // Sort props by
        // 1. whether they are editable (have a control)
        // 2. whether they are required
        // 3. alphabetically
        return props.map(propsWithControls).sort((a, b) => {
            if (!a.haveControl !== !b.haveControl) return !a.haveControl > !b.haveControl ? 1 : -1;

            if (!a.required !== !b.required) return !a.required > !b.required ? 1 : -1;

            if (!a.disabled !== !b.disabled) return !a.disabled < !b.disabled ? 1 : -1;

            // ensure value props are always first
            if (a.name === 'value') return -1;
            if (b.name === 'value') return 1;

            const [aName, aIndex] = sortName(a.name);
            const [bName, bIndex] = sortName(b.name);
            return aName === bName ? aIndex - bIndex : aName.localeCompare(bName);
        });
    }, [props]);

    return (
        <PropList
            data-type-props
            items={propsWithControl.map((prop) => ({
                name: prop.name,
                required: prop.required,
                description: prop.description,
                moreInfo: prop.moreInfo,
                type: prop.typeOptions?.map(String),
                defaultValue: prop.libraryDefault == null ? undefined : prop.libraryDefault.toString() || '""',
                minimum: prop.minimum,
                maximum: prop.maximum,
                control: onChange && prop.haveControl && (
                    <TypePropControl
                        onChange={(nextValue) => onChange({ [prop.name]: nextValue })}
                        prop={prop}
                        value={state?.[prop.name]}
                    />
                ),
                compactControl: (prop.exampleType || prop.type) === 'boolean',
            }))}
        />
    );
}
