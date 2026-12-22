import { useId } from '@ptrn/react/hooks/useId';
import { Fragment, useState } from 'react';
import { Markup } from 'components/Markup';
import { MoreInfoLink } from 'components/MoreInfoLink';
import { FunctionSignature } from 'src/meta';

export type PropsListEntry = {
    name: string;
    required?: boolean;
    description?: string;
    moreInfo?: string;
    /** The members of the type: one for a plain type, one per member of a union. */
    type?: string[];
    /** Left out of the entry when undefined: most props have no default, and saying so on each one is noise. */
    default?: string;
    minimum?: number;
    maximum?: number;
    /** What a function is called with and returns. The type then says "function" and this spells it out. */
    signature?: FunctionSignature;
};

// A union longer than this (role takes 80 values) opens on its first members, with the rest behind a disclosure.
const LONG_UNION = 14;
const SHOWN_MEMBERS = 8;

/** A break after each camel hump and hyphen, so a long name wraps between its words when its column is narrow. */
const breakable = (name: string) =>
    name.split(/(?<=[a-z])(?=[A-Z])|(?<=-)/).flatMap((part, index) => (index ? [<wbr key={index} />, part] : [part]));

/** The description closed with a period where it has none, so the reference link's sentence can follow it. */
const sentence = (description?: string) => description?.replace(/([\w)`])\s*$/, '$1.');

/** The type, with the end of a long union behind a button that opens it in place. */
function Type({ members }: { members: string[] }) {
    const [open, setOpen] = useState(false);
    const long = members.length > LONG_UNION;
    const shown = long && !open ? members.slice(0, SHOWN_MEMBERS) : members;

    return (
        <span data-fact="type">
            <span data-sr-only>Type: </span>
            {shown.map((member, index) => (
                <Fragment key={member}>
                    {index > 0 && <span data-sr-only> or </span>}
                    <code data-word={/^[\w-]{1,28}$/.test(member) || undefined}>{member}</code>{' '}
                </Fragment>
            ))}
            {long && (
                <button aria-expanded={open} data-more onClick={() => setOpen(!open)} type="button">
                    {open ? 'Show fewer' : `and ${members.length - SHOWN_MEMBERS} more`}
                </button>
            )}
        </span>
    );
}

// A signature longer than this puts each parameter on a line of its own, as a formatter would.
const LONG_SIGNATURE = 64;

/** A function's signature as code, then what its parameters and its result mean where the source says. */
// eslint-disable-next-line react/no-multi-comp
function Signature({ params, returns, returnsDescription }: FunctionSignature) {
    const written = params.map(({ name, optional, type }) => `${name}${optional ? '?' : ''}: ${type}`);
    const line = `(${written.join(', ')}) => ${returns}`;
    const described = params.filter(({ description }) => description);

    return (
        <dd data-signature>
            <code>
                {line.length > LONG_SIGNATURE && params.length > 1
                    ? `(\n${written.map((param) => `    ${param},\n`).join('')}) => ${returns}`
                    : line}
            </code>
            {(!!described.length || returnsDescription) && (
                <ul>
                    {described.map(({ name, description }) => (
                        <li key={name}>
                            <code>{name}</code> <Markup as="span">{description}</Markup>
                        </li>
                    ))}
                    {returnsDescription && (
                        <li>
                            <code>returns</code> <Markup as="span">{returnsDescription}</Markup>
                        </li>
                    )}
                </ul>
            )}
        </dd>
    );
}

/** What follows the name on an entry's first line: the type, whether it is required, the default and the range. */
// eslint-disable-next-line react/no-multi-comp
function Facts({ entry }: { entry: PropsListEntry }) {
    const values = (
        [
            ['Default', entry.default],
            ['Minimum', entry.minimum],
            ['Maximum', entry.maximum],
        ] as const
    ).filter(([, value]) => value !== undefined);

    if (!entry.type?.length && !entry.required && !values.length) return null;

    return (
        <dd data-facts>
            {!!entry.type?.length && <Type members={entry.type} />}
            {entry.required && (
                <>
                    {' '}
                    <span data-fact="required">Required</span>
                </>
            )}
            {values.map(([label, value]) => (
                <Fragment key={label}>
                    {' '}
                    <span data-fact>
                        {label}:&nbsp;<code>{value}</code>
                    </span>
                </Fragment>
            ))}
        </dd>
    );
}

/**
 * Props, attributes, events, slots or parts, set as reference entries in one column: the name, type and default run
 * along the first line as text, and the description sits under them, ending in a sentence that links to the reference.
 * It is a description list rather than a table because an entry is read on its own, and because text wraps where table
 * columns have to scroll. Used by the React props (TypeProps) and the Web Component reference (WebComponentApi).
 */
// eslint-disable-next-line react/no-multi-comp
export function PropsList({ entries, title, ...props }: { entries: PropsListEntry[]; title?: string }) {
    const titleId = useId();

    return (
        <div data-props-list {...props}>
            {title && (
                <p data-props-title id={titleId}>
                    {title}
                </p>
            )}
            <dl aria-labelledby={title ? titleId : undefined}>
                {entries.map((entry) => (
                    <div data-entry key={entry.name}>
                        <dt>
                            <code>{breakable(entry.name)}</code>
                        </dt>{' '}
                        <Facts entry={entry} />
                        {(entry.description || entry.moreInfo) && (
                            <dd data-description>
                                <Markup>{entry.moreInfo ? sentence(entry.description) : entry.description}</Markup>{' '}
                                <MoreInfoLink href={entry.moreInfo} />
                            </dd>
                        )}
                        {entry.signature && <Signature {...entry.signature} />}
                    </div>
                ))}
            </dl>
        </div>
    );
}
