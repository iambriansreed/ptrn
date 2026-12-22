import { SvgLink } from '@ptrn/icons/Link';
import { useId } from '@ptrn/react/hooks/useId';
import { useOutsideClick } from '@ptrn/react/hooks/useOutsideClick';
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
    /** What a function is called with and returns. The type then says "function", which opens this. */
    signature?: FunctionSignature;
};

// A union longer than this (role takes 80 values) opens on its first members, with the rest behind a disclosure.
const LONG_UNION = 14;
const SHOWN_MEMBERS = 8;

/** A break after each camel hump and hyphen, so a long name wraps between its words when its column is narrow. */
const breakable = (name: string) =>
    name.split(/(?<=[a-z])(?=[A-Z])|(?<=-)/).flatMap((part, index) => (index ? [<wbr key={index} />, part] : [part]));

/** An entry's id on the page. The name keeps its case, which can be all that tells two props apart. */
const entryId = (prefix: string, name: string) => `${prefix}-${name.replace(/[^\w-]+/g, '')}`;

/** The description closed with a period where it has none, so the reference link's sentence can follow it. */
const sentence = (description?: string) => description?.replace(/([\w)`])\s*$/, '$1.');

// A signature longer than this puts each parameter on a line of its own, as a formatter would.
const LONG_SIGNATURE = 64;

const signatureCode = ({ params, returns }: FunctionSignature) => {
    const written = params.map(({ name, optional, type }) => `${name}${optional ? '?' : ''}: ${type}`);
    const line = `(${written.join(', ')}) => ${returns}`;
    return line.length > LONG_SIGNATURE && params.length > 1
        ? `(\n${written.map((param) => `    ${param},\n`).join('')}) => ${returns}`
        : line;
};

// The prerender has no layout to measure, and React warns about a layout effect there.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The "function" pill: a button that opens the signature in a popover under it. Not the library's Popover, whose
 * header, close button and focus trap are for a message with actions; this is one piece of code to glance at. A click
 * elsewhere, Escape or Tab closes it.
 */
function FunctionType({ name, signature }: { name: string; signature: FunctionSignature }) {
    const [open, setOpen] = useState(false);
    const [root, setRoot] = useState<HTMLElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLSpanElement>(null);
    const id = useId();

    useOutsideClick({ elements: [root], callback: () => setOpen(false), disabled: !open, handleTabs: true });

    // Placed within the entry, which is as wide as the column: under the pill, or as far left as it takes to fit.
    useBrowserLayoutEffect(() => {
        if (!open) return;
        const place = () => {
            const button = buttonRef.current;
            const panel = panelRef.current;
            const entry = panel?.offsetParent;
            if (!button || !panel || !entry) return;
            panel.style.top = `${button.offsetTop + button.offsetHeight + 6}px`;
            panel.style.left = `${Math.max(0, Math.min(button.offsetLeft, entry.clientWidth - panel.offsetWidth))}px`;
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        place();
        window.addEventListener('resize', place);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('resize', place);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return (
        <span ref={setRoot}>
            <button
                aria-controls={open ? id : undefined}
                aria-expanded={open}
                aria-label={`function, signature of ${name}`}
                data-function
                onClick={() => setOpen(!open)}
                ref={buttonRef}
                type="button"
            >
                <code>function</code>
            </button>
            {open && (
                <span data-signature id={id} ref={panelRef}>
                    <code>{signatureCode(signature)}</code>
                </span>
            )}
        </span>
    );
}

/** The type, with the end of a long union behind a button that opens it in place. */
// eslint-disable-next-line react/no-multi-comp
function Type({ entry, members }: { entry: PropsListEntry; members: string[] }) {
    const [open, setOpen] = useState(false);
    const long = members.length > LONG_UNION;
    const shown = long && !open ? members.slice(0, SHOWN_MEMBERS) : members;

    return (
        <span data-fact="type">
            <span data-sr-only>Type: </span>
            {shown.map((member, index) => (
                <Fragment key={member}>
                    {index > 0 && <span data-sr-only> or </span>}
                    {member === 'function' && entry.signature ? (
                        <FunctionType name={entry.name} signature={entry.signature} />
                    ) : (
                        <code data-word={/^[\w-]{1,28}$/.test(member) || undefined}>{member}</code>
                    )}{' '}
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

/** What a function's parameters and its result mean, where the source says. */
// eslint-disable-next-line react/no-multi-comp
function SignatureNotes({ params, returnsDescription }: FunctionSignature) {
    if (!returnsDescription && !params.some(({ description }) => description)) return null;

    return (
        <dd data-signature-notes>
            <ul>
                {params
                    .filter(({ description }) => description)
                    .map(({ name, description }) => (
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
            {!!entry.type?.length && <Type entry={entry} members={entry.type} />}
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
 *
 * Each entry has a permalink beside its name, like the page's headings (NavContents). The names are not headings, so
 * neither "On this page" list picks them up. `idPrefix` keeps the ids of a page's lists apart.
 */
// eslint-disable-next-line react/no-multi-comp
export function PropsList({
    entries,
    idPrefix,
    title,
    ...props
}: {
    entries: PropsListEntry[];
    idPrefix: string;
    title?: string;
}) {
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
                    <div data-entry data-nav-target id={entryId(idPrefix, entry.name)} key={entry.name}>
                        <dt>
                            <code>{breakable(entry.name)}</code>
                            <a
                                aria-label={`Permalink: ${entry.name}`}
                                data-nav-link
                                href={`#${entryId(idPrefix, entry.name)}`}
                            >
                                <SvgLink />
                            </a>
                        </dt>{' '}
                        <Facts entry={entry} />
                        {(entry.description || entry.moreInfo) && (
                            <dd data-description>
                                <Markup>{entry.moreInfo ? sentence(entry.description) : entry.description}</Markup>{' '}
                                <MoreInfoLink href={entry.moreInfo} />
                            </dd>
                        )}
                        {entry.signature && <SignatureNotes {...entry.signature} />}
                    </div>
                ))}
            </dl>
        </div>
    );
}
