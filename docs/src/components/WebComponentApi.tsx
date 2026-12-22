import manifest from '@ptrn/web/custom-elements.json';
import { Markup } from 'components/Markup';
import { PropList } from 'components/PropList';
import { webComponents } from 'src/wc';
import { splitMoreInfo } from 'utils/moreInfo';

type Typed = { name?: string; type?: { text: string }; default?: string; description?: string };
type Element = {
    tagName?: string;
    customElement?: boolean;
    summary?: string;
    description?: string;
    attributes?: Typed[];
    events?: Typed[];
    slots?: Typed[];
    cssParts?: Typed[];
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

/** A type's members: one per value of a union of string literals (`'large' | 'small'`), else the whole type. */
const typeMembers = (text?: string) => {
    if (!text) return undefined;
    // An attribute that can be absent is optional, which the list says by having no default; the type need not.
    const members = text
        .split('|')
        .map((member) => member.trim())
        .filter((member) => member !== 'undefined' && member !== 'null');
    const literals = members.every((member) => /^'[^']*'$/.test(member));
    return literals ? members.map((member) => member.slice(1, -1)) : [members.join(' | ')];
};

/** A default without its quotes, as the React props show it, or undefined for none. */
const defaultValue = (value?: string) => {
    if (value === undefined || value === 'undefined' || value === 'null') return undefined;
    return /^'.*'$/.test(value) ? value.slice(1, -1) || '""' : value;
};

/** One titled list of an element's members, or nothing when it has none. */
function Members({ title, members, unnamed = '' }: { title: string; members?: Typed[]; unnamed?: string }) {
    if (!members?.length) return null;
    return (
        <section data-flow>
            <h5>{title}</h5>
            <PropList
                items={members.map((member) => ({
                    name: member.name || unnamed,
                    ...splitMoreInfo(member.description),
                    type: typeMembers(member.type?.text),
                    defaultValue: defaultValue(member.default),
                }))}
            />
        </section>
    );
}

/**
 * The elements behind one component (its tag and any `<tag>-*` children) as the Custom Elements Manifest describes
 * them: attributes, events, slots and parts. `@ptrn/web` builds the manifest from the element sources, and code editors
 * and the Model Context Protocol server read the same file, so these lists cannot drift from the code.
 */
// eslint-disable-next-line react/no-multi-comp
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
                    <Members members={element.attributes} title="Attributes" />
                    <Members members={element.events} title="Events" />
                    <Members members={element.slots} title="Slots" unnamed="(default)" />
                    <Members members={element.cssParts} title="Parts" />
                </section>
            ))}
        </section>
    );
}
