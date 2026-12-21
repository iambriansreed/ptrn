import '@ptrn/web/ChipGroup';
import closeIcon from '@ptrn/icons/Close.svg?raw';
import lightbulbIcon from '@ptrn/icons/Lightbulb.svg?raw';
import starIcon from '@ptrn/icons/StarOutline.svg?raw';
import { ChipGroupProps } from '@ptrn/react/ChipGroup';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { chipHtml, ChipWc } from 'src/wc/chip';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnChipGroup = 'ptrn-chip-group' as unknown as ComponentType<any>;

/** The React demo state (`overflow`, `items`) rendered as the element with one `ptrn-chip` per item. */
function ChipGroupWc({ items = [], overflow }: Partial<ChipGroupProps>) {
    return (
        <PtrnChipGroup overflow={overflow}>
            {items.map((item, index) => (
                <ChipWc key={item.label ?? index} {...item} />
            ))}
        </PtrnChipGroup>
    );
}

/** The markup a Web Component user writes for the current demo state. */
async function chipGroupToHtml({ items = [], overflow }: Partial<ChipGroupProps>) {
    const chips = await Promise.all(
        items.map((item) => chipHtml(item, { leading: item.leadingIcon, trailing: item.trailingIcon })),
    );
    return `<ptrn-chip-group${overflow ? ` overflow="${overflow}"` : ''}>\n${chips.join('\n')}\n</ptrn-chip-group>`;
}

const icon = (markup: string, slot: string) => markup.trim().replace('<svg', `<svg slot="${slot}"`);

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-chip-group overflow="scroll">
    <ptrn-chip label="Ideas">
        ${icon(lightbulbIcon, 'leading-icon')}
    </ptrn-chip>
    <ptrn-chip label="Favorites" badge-count="5" badge-size="x-small">
        ${icon(starIcon, 'leading-icon')}
    </ptrn-chip>
    <ptrn-chip label="Clear">
        ${icon(closeIcon, 'trailing-icon')}
    </ptrn-chip>
</ptrn-chip-group>`;

export const chipGroupWc: WebComponentDemo = {
    tag: 'ptrn-chip-group',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each item of the React `items` array is a `ptrn-chip` child.',
    Wrapper: ChipGroupWc,
    toHtml: (props) => chipGroupToHtml(props as Partial<ChipGroupProps>),
};
