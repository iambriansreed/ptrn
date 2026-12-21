/* eslint-disable react/no-multi-comp */
// cspell:words DTCG llms
import { CSSProperties, Fragment, ReactNode } from 'react';
import { Markdown } from 'components/Markdown';
import { Page } from 'components/Page';
import AboutSource from 'src/docs/about.md?raw';
import 'src/docs/about.scss';

/** Where a figure goes in about.md: an HTML comment on its own line, such as `<!-- figure:guess -->`. */
const FIGURE_MARKER = /^<!-- figure:([a-z]+) -->$/m;

/** The page's markdown without the figure markers, for the search index. */
export const aboutMarkdown = AboutSource.replace(new RegExp(FIGURE_MARKER.source, 'gm'), '');

function Figure({
    number,
    caption,
    name,
    children,
}: {
    number: number;
    caption: string;
    name: string;
    children: ReactNode;
}) {
    return (
        <figure data-about-figure={name}>
            {children}
            <figcaption>
                <span data-about-figure-number>Fig. {number}</span> {caption}
            </figcaption>
        </figure>
    );
}

/**
 * The same request, answered by an assistant that guesses and by one that looks the system up, drawn as the diff a
 * reviewer would read. Each pair is one list item: the guessed line, struck, and the looked-up line that replaces it.
 */
function GuessFigure() {
    const pairs = [
        {
            guessed: '<Button variant="blue">Sign in</Button>',
            guessedNote: 'No such variant',
            lookedUp: '<Button label="Sign in" variant="primary" />',
            lookedUpNote: 'Props read from the catalog',
        },
        {
            guessed: '<button className="btn">Cancel</button>',
            guessedNote: 'A raw button, though Button exists',
            lookedUp: '<Button label="Cancel" variant="tertiary" />',
            lookedUpNote: 'The system’s own Button',
        },
        {
            guessed: "style={{ color: '#005ea2' }}",
            guessedNote: 'A hardcoded color, though a token exists',
            lookedUp: "style={{ color: 'var(--theme-color-primary-dark)' }}",
            lookedUpNote: 'The token, so every theme repaints it',
        },
    ];

    return (
        <Figure caption="One request, guessed and looked up" name="guess" number={1}>
            <div data-about-diff>
                <div data-about-diff-head>
                    <span aria-hidden data-about-diff-dots>
                        <i />
                        <i />
                        <i />
                    </span>
                    <span data-about-diff-file>SignIn.tsx</span>
                    <span data-about-diff-prompt>
                        <span data-about-sr>Prompt: </span>“Add a sign-in form”
                    </span>
                </div>
                <ol data-about-diff-pairs>
                    {pairs.map((pair, index) => (
                        <li key={pair.guessed} style={{ '--about-i': index } as CSSProperties}>
                            <div data-about-diff-line="guessed">
                                <span aria-hidden data-about-diff-sign>
                                    −
                                </span>
                                <span data-about-sr>Guessed: </span>
                                <code>{pair.guessed}</code>
                                <span data-about-diff-note>
                                    <span aria-hidden data-about-diff-pin>
                                        {index + 1}
                                    </span>
                                    {pair.guessedNote}
                                </span>
                            </div>
                            <div data-about-diff-line="looked-up">
                                <span aria-hidden data-about-diff-sign>
                                    +
                                </span>
                                <span data-about-sr>Looked up: </span>
                                <code>{pair.lookedUp}</code>
                                <span data-about-diff-note>{pair.lookedUpNote}</span>
                            </div>
                        </li>
                    ))}
                </ol>
                <p data-about-diff-foot>
                    <code>
                        <span aria-hidden>$ </span>validate_code SignIn.tsx
                    </code>
                    <span data-about-stamp>0 issues</span>
                </p>
            </div>
        </Figure>
    );
}

/**
 * The code is the source; everything a person or an assistant reads is generated from it. Drawn as two sources that
 * meet at the build and fan out to the outputs. Each output marks which source feeds it, in text as well as in the
 * drawing, and hovering a source lights its own lines.
 */
function SourceFigure() {
    const sources = [
        {
            key: 'code',
            title: 'Component code',
            detail: 'TypeScript props and their JSDoc',
            sample: ['/** The button’s text. */', 'label: string;'],
        },
        {
            key: 'tokens',
            title: 'Design tokens',
            detail: 'The U.S. Web Design System, as DTCG files',
            sample: ['"primary-dark": {', '  "$value": "{blue-warm-70v}" }'],
        },
    ];
    const outputs = [
        { title: 'Prop tables and examples on this site', from: ['code'] },
        { title: 'catalog.json, shipped in @ptrn/react', from: ['code'] },
        { title: 'The MCP server’s answers', from: ['code', 'tokens'] },
        { title: 'llms.txt and DESIGN.md', from: ['code', 'tokens'] },
        { title: 'Token CSS, themes and types', from: ['tokens'] },
    ];
    // Where each output's line ends, as a percentage of the column's height: the middle of its row.
    const outputY = (index: number) => ((index + 0.5) / outputs.length) * 100;

    return (
        <Figure caption="One source, read at build time" name="source" number={2}>
            <div data-about-flow>
                <div data-about-sources>
                    <p data-about-label>Written once</p>
                    <ul>
                        {sources.map((source) => (
                            <li data-about-source={source.key} key={source.key}>
                                <strong>{source.title}</strong>
                                <span>{source.detail}</span>
                                <code aria-hidden data-about-sample>
                                    {source.sample.map((line) => (
                                        <span key={line}>{line}</span>
                                    ))}
                                </code>
                            </li>
                        ))}
                    </ul>
                </div>
                <svg aria-hidden data-about-wires="in" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M0 25 C55 25 45 50 100 50" data-from="code" />
                    <path d="M0 75 C55 75 45 50 100 50" data-from="tokens" />
                </svg>
                <div aria-hidden data-about-build>
                    <span>build</span>
                </div>
                <svg aria-hidden data-about-wires="out" preserveAspectRatio="none" viewBox="0 0 100 100">
                    {outputs.map((output, index) => (
                        <path
                            d={`M0 50 C50 50 50 ${outputY(index)} 100 ${outputY(index)}`}
                            data-from={output.from.join(' ')}
                            key={output.title}
                        />
                    ))}
                </svg>
                <div data-about-outputs>
                    <p data-about-label>Generated</p>
                    <ul>
                        {outputs.map((output) => (
                            <li data-from={output.from.join(' ')} key={output.title}>
                                <span>{output.title}</span>
                                <span data-about-feeds>
                                    <span data-about-sr>From </span>
                                    {sources.map((source) => (
                                        <span
                                            data-about-feed={source.key}
                                            data-on={output.from.includes(source.key) || undefined}
                                            key={source.key}
                                            title={source.title}
                                        >
                                            {output.from.includes(source.key) && (
                                                <span data-about-sr>{source.title.toLowerCase()} </span>
                                            )}
                                        </span>
                                    ))}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Figure>
    );
}

/**
 * The gate every change goes through, from whoever wrote it, drawn as one line with a stop for each check. The machines
 * are small stops; the last stop, the review, is the person. Hovering the figure sends a change down the line.
 */
function ChecksFigure() {
    const steps = [
        { label: 'Pull request', detail: 'From a person or an agent', kind: 'start' },
        { label: 'Lint and types', detail: 'Code, specs, CSS tokens, formatting' },
        { label: 'Unit tests', detail: 'React, MCP, styles, Figma plugin' },
        { label: 'Browser tests', detail: 'Web Components and the docs site' },
        { label: 'Accessibility', detail: 'Every component, every theme' },
        { label: 'Visual regression', detail: 'Screenshots, every theme' },
        { label: 'Review', detail: 'I read it and decide', kind: 'person' },
    ];

    return (
        <Figure caption="The same checks for every change" name="checks" number={3}>
            <div data-about-line>
                <ol data-about-steps>
                    {steps.map((step, index) => (
                        <li
                            data-about-stop={step.kind ?? 'check'}
                            key={step.label}
                            style={{ '--about-i': index } as CSSProperties}
                        >
                            <span aria-hidden data-about-dot />
                            <span data-about-stop-text>
                                <span data-about-step-number>{String(index + 1).padStart(2, '0')}</span>
                                <strong>{step.label}</strong>
                                <span>{step.detail}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </Figure>
    );
}

const FIGURES: Record<string, () => ReactNode> = {
    guess: GuessFigure,
    source: SourceFigure,
    checks: ChecksFigure,
};

/**
 * The About page: about.md, with a figure wherever the markdown has a `<!-- figure:name -->` marker. The markdown is
 * split at the markers, and each piece is rendered as its own prose block.
 */
export function About() {
    const parts = AboutSource.split(FIGURE_MARKER);

    return (
        <Page data-about>
            {parts.map((part, index) => {
                // split() with a capture group alternates: markdown, figure name, markdown, figure name, ...
                if (index % 2 === 1) {
                    const FigureComponent = FIGURES[part];
                    return FigureComponent ? <FigureComponent key={part} /> : null;
                }
                return (
                    <Fragment key={index}>
                        <Markdown md={part} />
                    </Fragment>
                );
            })}
        </Page>
    );
}
