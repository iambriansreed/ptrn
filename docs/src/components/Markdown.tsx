import { PrettyParser } from '@ptrn/react/utils/demo';
import MarkdownBase, { RuleType } from 'markdown-to-jsx';
import { Fragment } from 'react';
import { ProseLink } from 'components/ProseLink';
import { Syntax } from 'components/Syntax';
import { headingId } from 'src/utils/markdownText';

/**
 * Renders a markdown document as USWDS prose (`@ptrn/styles/prose.css`). The blocks are direct children of the
 * `data-prose` element, which is what the prose styles select.
 *
 * Headings get ids from `headingId`, the same ids the search links to. `idPrefix` keeps them unique when one page
 * renders several documents with the same headings, such as two changelogs that both have a `0.1.0`. A function picks
 * the prefix for each heading's text.
 */
export function Markdown({ md, idPrefix }: { md: string; idPrefix?: string | ((heading: string) => string) }) {
    return (
        <div data-prose>
            <MarkdownBase
                options={{
                    wrapper: Fragment,
                    forceWrapper: true,
                    slugify: (heading) =>
                        headingId(heading, typeof idPrefix === 'function' ? idPrefix(heading) : idPrefix),
                    overrides: { a: ProseLink },
                    renderRule(next, node, _, state) {
                        if (node.type === RuleType.codeBlock) {
                            let language: PrettyParser | undefined;

                            if (node.lang === 'tsx') language = 'typescript';
                            if (node.lang === 'ts') language = 'typescript';
                            if (node.lang === 'css') language = 'scss';
                            // Shown as written: run through the TypeScript parser, markup with more than one root
                            // element is rejected, and a single element gains a trailing semicolon.
                            if (node.lang === 'html') language = 'html';
                            if (node.lang === 'bash') language = 'bash' as unknown as PrettyParser;
                            // Not a Prettier parser here, so the block is shown as written instead of being run
                            // through the TypeScript parser, which rejects a bare object and logs an error.
                            if (node.lang === 'json') language = 'json' as unknown as PrettyParser;

                            return <Syntax code={node.text} key={state.key} language={language} />;
                        }
                        return next();
                    },
                }}
            >
                {md}
            </MarkdownBase>
        </div>
    );
}
