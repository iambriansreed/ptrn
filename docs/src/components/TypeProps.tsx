import { TypePropertyDemo } from '@ptrn/react/utils/demo';
import { PropsList, PropsListEntry } from 'components/PropsList';
import { sortProps, typeMembers } from 'utils/typeProps';

const typeOf = ({ type, options, signature }: TypePropertyDemo): string[] | undefined => {
    if (type === 'multiline') return ['string'];
    if (type === 'string,boolean') return ['string', 'boolean'];
    if (!type) return options?.map(String);
    if (typeof type !== 'string') return type.map(String);
    // The signature is spelled out under the description, so in the type it is only "function".
    return typeMembers(type).map((member) => (signature && member.includes('=>') ? 'function' : member));
};

const entry = (prop: TypePropertyDemo): PropsListEntry => ({
    name: prop.name,
    required: prop.required,
    description: prop.description,
    moreInfo: prop.moreInfo,
    type: typeOf(prop),
    default: prop.default?.toString(),
    minimum: prop.minimum,
    maximum: prop.maximum,
    signature: prop.signature,
});

// The props every component shares (event handlers, ARIA attributes) sit apart from the ones that are its own.
const GROUPS: { title: string; has: (name: string) => boolean }[] = [
    { title: 'Events', has: (name) => /^on[A-Z]/.test(name) },
    { title: 'Accessibility', has: (name) => name === 'role' || name.startsWith('aria-') },
];

/** A React type's properties as reference entries: its own props first, then its events, then its ARIA attributes. */
export function TypeProps({ idPrefix = 'prop', props }: { idPrefix?: string; props: TypePropertyDemo[] }) {
    const sorted = sortProps(props);
    const own = sorted.filter((prop) => !GROUPS.some((group) => group.has(prop.name)));

    return (
        <div data-type-props>
            {!!own.length && <PropsList entries={own.map(entry)} idPrefix={idPrefix} />}
            {GROUPS.map(({ title, has }) => {
                const group = sorted.filter((prop) => has(prop.name));
                return (
                    !!group.length && (
                        <PropsList entries={group.map(entry)} idPrefix={idPrefix} key={title} title={title} />
                    )
                );
            })}
        </div>
    );
}
