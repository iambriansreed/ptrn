import manifest from '@ptrn/web/custom-elements.json';
import { Markup } from 'components/Markup';
import { PropsList, PropsListEntry } from 'components/PropsList';
import { webComponents } from 'src/wc';
import { splitMoreInfo } from 'utils/moreInfo';
import { typeMembers as unionMembers } from 'utils/typeProps';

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

/** A type's members: one per value of a union of string literals (`'large' | 'small'`), else one per type. */
const typeMembers = (text?: string) => {
    if (!text) return undefined;
    // An attribute that can be absent is optional, which the entry says by not being required; the type need not.
    const members = text
        .split('|')
        .map((member) => member.trim())
        .filter((member) => member !== 'undefined' && member !== 'null');
    const literals = members.every((member) => /^'[^']*'$/.test(member));
    return literals ? members.map((member) => member.slice(1, -1)) : unionMembers(members.join(' | '));
};

/** A default as the React props show it: the value without its quotes, or nothing when there is none or it is empty. */
const defaultValue = (value?: string) => {
    if (value === undefined || value === 'undefined' || value === 'null' || value === "''") return undefined;
    return /^'.*'$/.test(value) ? value.slice(1, -1) : value;
};

const entry = (member: Typed): PropsListEntry => ({
    name: member.name,
    ...splitMoreInfo(member.description),
    type: typeMembers(member.type?.text),
    default: defaultValue(member.default),
});

/**
 * The elements behind one component (its tag and any `<tag>-*` children) as the Custom Elements Manifest describes
 * them: attributes, events, slots and parts. `@ptrn/web` builds the manifest from the element sources, and code editors
 * and the Model Context Protocol server read the same file, so these lists cannot drift from the code.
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
                        <PropsList
                            entries={element.attributes.map(entry)}
                            idPrefix={`${element.tagName}-attribute`}
                            title="Attributes"
                        />
                    )}
                    {!!element.events?.length && (
                        <PropsList
                            entries={element.events.map(entry)}
                            idPrefix={`${element.tagName}-event`}
                            title="Events"
                        />
                    )}
                    {!!element.slots?.length && (
                        <PropsList
                            entries={element.slots.map((slot) => entry({ ...slot, name: slot.name || '(default)' }))}
                            idPrefix={`${element.tagName}-slot`}
                            title="Slots"
                        />
                    )}
                    {!!element.cssParts?.length && (
                        <PropsList
                            entries={element.cssParts.map((part) => entry({ ...part, name: part.name || '' }))}
                            idPrefix={`${element.tagName}-part`}
                            title="Parts"
                        />
                    )}
                </section>
            ))}
        </section>
    );
}
