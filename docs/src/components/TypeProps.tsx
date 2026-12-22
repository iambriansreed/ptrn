import { Table } from '@ptrn/react/Table';
import { Tag } from '@ptrn/react/Tag';
import { Txt } from '@ptrn/react/Txt';
import { TypePropertyDemo, TypePropertyDemoWithControls } from '@ptrn/react/utils/demo';
import { useMemo } from 'react';
import { Markup } from 'components/Markup';
import { MoreInfoLink } from 'components/MoreInfoLink';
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
 * A type as tags: one per member of a union, at its top level only so a function's or a generic's own unions stay
 * whole, with string literals unquoted the way a literal union's options show. `'tel-national' | 'off' | string` is
 * three tags, where it used to be one tag cut off after a few members.
 */
const typeTags = (type: string): string[] => {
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
            ? typeTags(nextProp.type)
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
        <Table
            columns={[
                {
                    key: 'name',
                    label: 'Name',
                    width: 'auto',
                    valign: 'top',
                    formatter: (row) => (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--usa-spacing-1)' }}>
                            {row.name}
                        </div>
                    ),
                },
                {
                    key: 'description-type',
                    label: 'Description / Type',
                    width: '1fr',
                    valign: 'top',
                    formatter: (row) => (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--usa-spacing-1)' }}>
                            {row['description-type']}
                        </div>
                    ),
                },
                {
                    key: 'default',
                    label: 'Default',
                    width: 'auto',
                    valign: 'top',
                },
                !!onChange && {
                    key: 'controls',
                    label: 'Controls',
                    width: '200px',
                    valign: 'top',
                },
            ]}
            data={propsWithControl.map((prop) => {
                return {
                    id: prop.name,
                    name: (
                        <>
                            <Txt as="div" variant="labels-small">
                                {prop.name}
                            </Txt>
                            {prop.required && <Tag color="error" label="required" size="x-small" />}
                        </>
                    ),
                    'description-type': (
                        <>
                            <Markup data-description>{prop.description}</Markup>
                            <MoreInfoLink href={prop.moreInfo} name={prop.name} />
                            <div data-type-options>
                                {prop.typeOptions?.map((o) => (
                                    <Tag
                                        color="info"
                                        key={`${o}1`}
                                        label={o.toString()}
                                        size="x-small"
                                        variant="flat"
                                    />
                                ))}
                            </div>
                            {'minimum' in prop && (
                                <Txt
                                    as="div"
                                    style={{
                                        fontStyle: 'italic',
                                        color: 'var(--theme-color-base-dark)',
                                    }}
                                    variant="labels-small"
                                >{`Minimum: ${prop.minimum}`}</Txt>
                            )}
                            {'maximum' in prop && (
                                <Txt
                                    as="div"
                                    style={{
                                        fontStyle: 'italic',
                                        color: 'var(--theme-color-base-dark)',
                                    }}
                                    variant="labels-small"
                                >{`Maximum: ${prop.maximum}`}</Txt>
                            )}
                        </>
                    ),
                    default:
                        typeof prop.libraryDefault === 'undefined' ? (
                            // Base, not warning: a missing default is not a warning, and the warning tag's small text
                            // is 4.1:1 on its fill, under the 4.5:1 that 12px text needs (1.4.3).
                            <Tag color="base" label="None" size="x-small" variant="flat" />
                        ) : (
                            <Tag
                                color="success"
                                label={prop.libraryDefault != null ? prop.libraryDefault.toString() : ''}
                                size="x-small"
                                variant="flat"
                            />
                        ),
                    controls: onChange && (
                        <div style={{ width: '180px', maxWidth: '100%' }}>
                            <TypePropControl
                                onChange={(nextValue) => onChange({ [prop.name]: nextValue })}
                                prop={prop}
                                value={state?.[prop.name]}
                            />
                        </div>
                    ),
                };
            })}
            data-props
            data-type-props
            pageSize={99}
        />
    );
}
