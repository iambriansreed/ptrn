import { TypePropertyDemo } from '@ptrn/react/utils/demo';
import { PROPERTY_NAME_CUSTOM_SORT } from 'src/config';

/** Whether a prop has a control that edits it in the demo. Mirrors the types TypePropControl renders. */
export const hasPropTypeControl = (prop: TypePropertyDemo) => {
    const type = prop.exampleType || prop.type;

    // An id is generated when the component renders, so it is never edited in the demo.
    if (prop.type === 'string' && (prop.name === 'id' || prop.name.endsWith('Id'))) return false;

    return Boolean(
        type === 'PtrnIcon' ||
        type === 'multiline' ||
        type === 'string' ||
        type === 'string,boolean' ||
        type === 'number' ||
        type === 'boolean' ||
        (Array.isArray(type) && type.join() === 'string,boolean') ||
        prop.options?.length,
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
 * Props in reading order: the required ones, then `value`, then the rest by name, ARIA attributes last. Returns a new
 * array.
 */
export const sortProps = <Prop extends TypePropertyDemo>(props: Prop[]): Prop[] =>
    [...props].sort((a, b) => {
        if (!a.required !== !b.required) return a.required ? -1 : 1;
        if ((a.name === 'value') !== (b.name === 'value')) return a.name === 'value' ? -1 : 1;

        const aAria = a.name.startsWith('aria-');
        if (aAria !== b.name.startsWith('aria-')) return aAria ? 1 : -1;

        const [aName, aIndex] = sortName(a.name);
        const [bName, bIndex] = sortName(b.name);
        return aName === bName ? aIndex - bIndex : aName.localeCompare(bName);
    });

/**
 * The members of a union type, at its top level only so a function's or a generic's own unions stay whole, with string
 * literals unquoted the way a literal union's options show: `'tel-national' | 'off' | string` has three members.
 */
export const typeMembers = (type: string): string[] => {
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
