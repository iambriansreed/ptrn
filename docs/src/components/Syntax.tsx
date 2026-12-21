import { Fab } from '@ptrn/react/Fab';
import { useId } from '@ptrn/react/hooks/useId';
import { useTimeout } from '@ptrn/react/hooks/useTimeout';
import { PrettyParser } from '@ptrn/react/utils/demo';
import hljs from 'highlight.js';
import { CSSProperties, useEffect, useRef, useState } from 'react';
import { pretty } from 'utils/pretty';
import useMountedState from 'utils/useMountState';

export function Syntax({
    code: preCode,
    language = 'typescript',
    style: propStyle = {},
    pretty: prettyProp,
}: {
    code: string;
    language?: PrettyParser;
    style?: CSSProperties;
    pretty?: boolean;
}) {
    const makePretty =
        prettyProp || language === 'typescript' || language.endsWith('css') || language.endsWith('script');

    const preId = useId();

    const [code, setCode] = useState('');

    const isMounted = useMountedState();

    const element = useRef<HTMLElement | null>(null);

    useEffect(() => {
        element.current = document.querySelector<HTMLElement>(`pre[id="${preId}"] code`)!;
    }, [preId]);

    useEffect(() => {
        if (!makePretty) {
            setCode(preCode);
            return;
        }
        pretty(preCode, { parser: language }).then((next) => {
            if (isMounted()) setCode(next);
            delete element.current!.dataset.highlighted;
        });
    }, [preCode, isMounted, makePretty, language]);

    useEffect(() => {
        if (!element.current) return;

        if (code && element.current?.dataset.highlighted !== 'yes') hljs.highlightElement(element.current);
    }, [code, preId]);

    // Which box scrolls sideways, checked when the code or the box changes size. Both can: the pre scrolls, and so does
    // the code once highlight.js's theme makes it a block with its own overflow, so each one is measured.
    const [scrolls, setScrolls] = useState({ pre: false, code: false });

    useEffect(() => {
        const pre = document.getElementById(preId);
        if (!pre || typeof ResizeObserver === 'undefined') return;

        const overflows = (box: Element | null) => !!box && box.scrollWidth > box.clientWidth + 1;
        const measure = () => {
            const next = { pre: overflows(pre), code: overflows(pre.firstElementChild) };
            setScrolls((last) => (last.pre === next.pre && last.code === next.code ? last : next));
        };
        const observer = new ResizeObserver(measure);
        observer.observe(pre);
        if (pre.firstElementChild) observer.observe(pre.firstElementChild);
        measure();
        return () => observer.disconnect();
    }, [preId, code]);

    const DEFAULT_COPY_LABEL = 'Copy';

    const [copyLabel, setCopyLabel] = useState(() => DEFAULT_COPY_LABEL);
    const copyTimeout = useTimeout();

    return (
        <div data-syntax style={propStyle}>
            <Fab
                data-copy-code
                label={copyLabel}
                onClick={() => {
                    if (!navigator?.clipboard?.writeText) return;

                    navigator.clipboard.writeText(code);
                    setCopyLabel('Copied');
                    copyTimeout.set(() => setCopyLabel(DEFAULT_COPY_LABEL), 2000);
                }}
                placement="top-right"
                size="medium"
                style={{ marginTop: '-10px', marginRight: '-10px' }}
                variant="neutral"
            />
            {/* A block wider than its box scrolls sideways; as a tab stop the arrow keys can scroll it (2.1.1). The tab stop
                goes on the box that scrolls, the code when it does, else the pre. The lint rule has no exception for a
                scrolling region, which is the one case WCAG asks for it. */}
            <pre id={preId} tabIndex={scrolls.pre && !scrolls.code ? 0 : undefined}>
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
                <code className={`language-${language}`} tabIndex={scrolls.code ? 0 : undefined}>
                    {code}
                </code>
            </pre>
        </div>
    );
}
