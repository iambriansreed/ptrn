import { Table } from '@ptrn/react/Table';
import { Tag } from '@ptrn/react/Tag';
import { Txt } from '@ptrn/react/Txt';
import manifest from '@ptrn/web/custom-elements.json';
import { ReactNode } from 'react';
import { Markup } from 'components/Markup';
import { MoreInfoLink } from 'components/MoreInfoLink';
import { webComponents } from 'src/wc';
import { splitMoreInfo } from 'utils/moreInfo';

type Typed = { name: string; type?: { text: string }; default?: string; description?: string };
type Named = { name?: string; description?: string };
type Element = {
    tagName?: string;
    customElement?: boolean;
    summary?: string;
    description?: string;
    attributes?: Typed[];
    events?: Typed[];
    slots?: Named[];
    cssParts?: Named[];
};

const elements = (manifest as unknown as { modules: { declarations?: Element[] }[] }).modules
    .flatMap((module) => module.declarations ?? [])
    .filter((declaration) => declaration.customElement && declaration.tagName);

const componentTags = Object.values(webComponents).map((demo) => demo!.tag);

/**
 * The component an element belongs to: the longest component tag it is, or starts with. `ptrn-badge-dot` is its own
 * component, not a child of `ptrn-badge`, while `ptrn-accordion-item` belongs to `ptrn-accordion`.
 */
const ownerTag = (tagName: string) =>
    componentTags
        .filter((tag) => tagName === tag || tagName.startsWith(`${tag}-`))
        .sort((a, b) => b.length - a.length)[0];

// Every table names the member in a column of the same width, so the tables of one element line up; the default takes
// what it needs and the description takes the rest. The cells match the React props table (TypeProps).
const NAME_WIDTH = '11rem';

const column = (key: string, label: string, width = '1fr') => ({ key, label, width, valign: 'top' as const });

const stack = (children: ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--usa-spacing-1)' }}>{children}</div>
);

const name = (text?: string) => (
    <Txt as="div" variant="labels-small">
        {text}
    </Txt>
);

/** A type's tags: one per value of a union of string literals (`'large' | 'small'`), else one for the whole type. */
const typeTags = (text?: string) => {
    if (!text) return null;
    // An attribute that can be absent is optional, which the table says by having no default; the type need not.
    const members = text
        .split('|')
        .map((member) => member.trim())
        .filter((member) => member !== 'undefined' && member !== 'null');
    const literals = members.every((member) => /^'[^']*'$/.test(member));
    const labels = literals ? members.map((member) => member.slice(1, -1)) : [members.join(' | ')];
    return (
        <div data-type-options>
            {labels.map((label) => (
                <Tag color="info" key={label} label={label} size="x-small" variant="flat" />
            ))}
        </div>
    );
};

/** The described member: its description, then its "More info" link when it names a reference page. */
const described = (member: string, text?: string, type?: string) => {
    const { description, moreInfo } = splitMoreInfo(text);
    return stack(
        <>
            {description && <Markup>{description}</Markup>}
            <MoreInfoLink href={moreInfo} name={member} />
            {typeTags(type)}
        </>,
    );
};

/** A default as the React table shows it: the value in a success tag, or None. */
const defaultTag = (value?: string) => {
    if (value === undefined || value === 'undefined' || value === 'null')
        return <Tag color="base" label="None" size="x-small" variant="flat" />;
    const label = /^'.*'$/.test(value) ? value.slice(1, -1) || '""' : value;
    return <Tag color="success" label={label} size="x-small" variant="flat" />;
};

/**
 * The elements behind one component (its tag and any `<tag>-*` children) as the Custom Elements Manifest describes
 * them: attributes, events, slots and parts. `@ptrn/web` builds the manifest from the element sources, and code editors
 * and the Model Context Protocol server read the same file, so these tables cannot drift from the code.
 */
export function WebComponentApi({ tag }: { tag: string }) {
    // The component's own element first, then its children. ownerTag keeps another component's elements out:
    // `ptrn-input-number` is not part of `ptrn-input`.
    const own = elements
        .filter((element) => ownerTag(element.tagName!) === tag)
        .sort((a, b) => (a.tagName === tag ? -1 : b.tagName === tag ? 1 : 0));
    if (own.length === 0) return null;

    return (
        <section data-flow data-wc-api>
            <h3 id="elements">Elements</h3>
            <p>
                From the package&apos;s Custom Elements Manifest, <code>@ptrn/web/custom-elements.json</code>. Code
                editors and the Model Context Protocol server read the same file.
            </p>
            {own.map((element) => (
                <section data-flow data-wc-element key={element.tagName}>
                    <h4 id={element.tagName}>
                        <code>{`<${element.tagName}>`}</code>
                    </h4>
                    {(element.summary || element.description) && (
                        <Markup>{element.summary || element.description}</Markup>
                    )}
                    {!!element.attributes?.length && (
                        <Table
                            columns={[
                                column('name', 'Attribute', NAME_WIDTH),
                                column('description', 'Description / Type'),
                                column('default', 'Default', 'auto'),
                            ]}
                            data={element.attributes.map((attribute) => ({
                                id: attribute.name,
                                name: name(attribute.name),
                                description: described(attribute.name, attribute.description, attribute.type?.text),
                                default: defaultTag(attribute.default),
                            }))}
                            pageSize={100}
                            title="Attributes"
                        />
                    )}
                    {!!element.events?.length && (
                        <Table
                            columns={[column('name', 'Event', NAME_WIDTH), column('description', 'Fires / Detail')]}
                            data={element.events.map((event) => ({
                                id: event.name,
                                name: name(event.name),
                                description: described(event.name, event.description, event.type?.text),
                            }))}
                            pageSize={100}
                            title="Events"
                        />
                    )}
                    {!!element.slots?.length && (
                        <Table
                            columns={[column('name', 'Slot', NAME_WIDTH), column('description', 'Takes')]}
                            data={element.slots.map((slot) => ({
                                id: slot.name || 'default',
                                name: name(slot.name || '(default)'),
                                description: described(slot.name || 'the default slot', slot.description),
                            }))}
                            pageSize={100}
                            title="Slots"
                        />
                    )}
                    {!!element.cssParts?.length && (
                        <Table
                            columns={[column('name', 'Part', NAME_WIDTH), column('description', 'Styles')]}
                            data={element.cssParts.map((part) => ({
                                id: part.name || '',
                                name: name(part.name),
                                description: described(part.name || 'the part', part.description),
                            }))}
                            pageSize={100}
                            title="Parts"
                        />
                    )}
                </section>
            ))}
        </section>
    );
}
