import { ComponentSpec } from '-/types/meta';

/**
 * What BottomNavigation is made of, how the keyboard drives it, what it owes assistive technology, and the behaviors
 * every implementation must pass. It is a TabList, as TabGroup is, so the keyboard and roles match TabGroup's spec.
 */
export const spec: ComponentSpec = {
    name: 'BottomNavigation',
    summary: 'A bar of three to five top-level destinations at the bottom of a mobile app, one of them selected.',
    anatomy: [
        {
            part: 'bar',
            role: 'tablist',
            description: 'The bar, named by label. Flat or elevated; inline, or fixed to the bottom of the viewport.',
        },
        {
            part: 'destination',
            role: 'tab',
            description:
                'An icon over its label (beside it from 640px wide), with an optional badge. The selected one carries aria-selected and shows iconSelected; a disabled one carries aria-disabled.',
        },
        {
            part: 'spacer',
            description:
                'In fixed mode only: an aria-hidden block as tall as the bar, where the bar is placed, so the page ends above the bar.',
        },
    ],
    keyboard: [
        { keys: ['Tab'], description: 'Moves focus to the active destination; a single stop for the whole bar.' },
        {
            keys: ['ArrowRight', 'ArrowLeft'],
            description: 'Move the active destination, skipping disabled ones and wrapping at the ends.',
        },
        { keys: ['Enter', 'Space'], description: 'Select the active destination.' },
    ],
    accessibility: {
        roles: "A tablist of tabs with aria-selected, as a native app's tab bar. The view each destination shows is the consumer's, so no tab names a panel. Icons are aria-hidden.",
        labels: 'label names the bar; each destination is named by its visible label.',
        focus: 'Roving: only the active destination is in the tab order. A fixed bar sets scroll-padding-bottom on the page, so a focused element scrolls into view above the bar instead of behind it.',
        targetSize: 44,
    },
    behaviors: [
        {
            id: 'renders-destinations',
            description:
                'Every option is a tab, named by its label, in a tablist named by label; no tab names a panel.',
        },
        {
            id: 'selected',
            description:
                'The destination whose value matches is selected and shows iconSelected; the others show icon.',
        },
        { id: 'click-selects', description: 'Clicking a destination calls onChange with its value.' },
        { id: 'disabled', description: 'A disabled destination is marked and clicking it changes nothing.' },
        {
            id: 'arrow-keys',
            description: 'ArrowRight and ArrowLeft move the active destination, skipping disabled ones.',
        },
        { id: 'enter-space-select', description: 'Enter or Space selects the active destination.' },
        {
            id: 'links',
            description:
                'When every option has an href the bar is a navigation landmark of links: each destination is a link, the current one has aria-current="page", every link is a Tab stop, and a click calls onChange and follows the link.',
        },
        {
            id: 'badge-on-icon',
            description:
                "Below 640px the badge sits on the icon's corner, inside the bar, rather than under the label.",
        },
        { id: 'needs-two', description: 'With fewer than two options nothing renders.' },
        {
            id: 'fixed',
            description: 'mode fixed pins the bar and leaves an aria-hidden spacer in its place; inline leaves none.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core, inline and fixed.' },
    ],
};
