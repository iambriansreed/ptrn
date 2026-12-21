/* eslint-disable react/no-multi-comp */
import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { COMPONENT_PHASE_COLORS as colors } from '@ptrn/react/constants/phases';
import { ElementProps } from '@ptrn/react/types/common';
import { Link } from 'react-router-dom';
import { Page } from 'components/Page';
import { Ptrn } from 'components/Ptrn';
import { PtrnOnlyIndexMark } from 'components/PtrnOnlyIndexMark';
import { componentsMeta } from 'src/meta';
import { showUtilityComponent } from 'src/routes';
import { componentPath } from 'src/utils/links';
import { isReleased, phaseLabel } from 'src/utils/phases';
import { USWDS_VERSION } from 'src/utils/ptrnOnly';
import { pascalCaseToTitleCase } from 'src/utils/strings';

import 'src/docs/components.scss';

type Entry = (typeof componentsMeta)[number];

/** Components grouped under their first letter, in order, as a book's index groups its entries. */
function byLetter(entries: Entry[]) {
    const groups = new Map<string, Entry[]>();
    [...entries]
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach((entry) => {
            const letter = entry.name[0].toUpperCase();
            groups.set(letter, [...(groups.get(letter) || []), entry]);
        });
    return [...groups.entries()];
}

/**
 * The components overview, set as an index: each letter in the left margin of its group, the names flowing down columns
 * as wide as the window allows. A name is a link; a dot after it marks a component still in preview.
 */
function ComponentIndex({ entries, label, showPhase }: { entries: Entry[]; label: string; showPhase?: boolean }) {
    return (
        <nav aria-label={label} data-component-index>
            {byLetter(entries).map(([letter, group]) => (
                <div data-index-group key={letter}>
                    <span aria-hidden data-index-letter>
                        {letter}
                    </span>
                    <ul>
                        {group.map((component) => (
                            <li key={component.name}>
                                <Link to={componentPath(component.slug)}>{pascalCaseToTitleCase(component.name)}</Link>
                                {showPhase && component.phase !== 'Stable' && (
                                    <Tooltip label={phaseLabel(component.phase)}>
                                        {(triggerProps) => (
                                            <Dot
                                                {...triggerProps}
                                                aria-label={phaseLabel(component.phase)}
                                                color={colors[component.phase]}
                                                role="img"
                                            />
                                        )}
                                    </Tooltip>
                                )}
                                {component.ptrnOnly && <PtrnOnlyIndexMark />}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </nav>
    );
}

export function Components() {
    const standard = componentsMeta.filter((component) => component.phase !== 'Utility' && isReleased(component));
    const utility = componentsMeta.filter(
        (component) => component.phase === 'Utility' && showUtilityComponent(component),
    );
    // A dot marks a component still in preview. With none in preview, the intro and the key leave the dot out.
    const inPreview = standard.some((component) => component.phase !== 'Stable');

    return (
        <Page flow>
            <h1 data-page-title id="components">
                Components
            </h1>
            <p data-page-lede>
                {standard.length} components, A to Z.{' '}
                {inPreview && 'A dot marks one still in preview: usable, but its props may change.'}
            </p>
            <ComponentIndex entries={standard} label="Components" showPhase />
            <dl aria-label="Key" data-index-key>
                {inPreview && (
                    <div>
                        <dt>
                            <Dot color={colors.UXReview} />
                        </dt>
                        <dd>Preview</dd>
                    </div>
                )}
                <div>
                    <dt>
                        <PtrnOnlyIndexMark decorative />
                    </dt>
                    <dd>
                        <Ptrn /> original: a component not in USWDS {USWDS_VERSION}
                    </dd>
                </div>
            </dl>
            <h2>Utility components</h2>
            <p>
                Utility components are used to build complex components by composing simpler ones. These are not meant
                to be used directly in applications but can be useful in prototyping and building new components.
            </p>
            <ComponentIndex entries={utility} label="Utility components" />
        </Page>
    );
}

/**
 * The phase colors are theme color names ('accent-cool'), not CSS colors, so the dot takes the theme token for the
 * name. The old overview passed the name straight to background-color, which drew nothing.
 */
function Dot({ color, ...props }: ElementProps<{ color: string }, 'span'>) {
    return <span {...props} data-phase-dot style={{ backgroundColor: `var(--theme-color-${color}-medium)` }} />;
}
