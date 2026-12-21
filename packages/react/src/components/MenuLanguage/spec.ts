import { ComponentSpec } from '-/types/meta';

export const spec: ComponentSpec = {
    name: 'MenuLanguage',
    summary:
        'A language switcher: one button naming the other language when there are two, a menu of every language when there are more.',
    anatomy: [
        {
            part: 'toggle',
            role: 'link',
            description:
                'With two languages: a Button naming the other language in that language, a link when it has an href.',
        },
        {
            part: 'button',
            role: 'button',
            description: 'With three or more: a Button, "Languages" by default, that opens the menu.',
        },
        { part: 'menu', role: 'menu', description: 'The languages, named by the button text.' },
        {
            part: 'language',
            role: 'menuitemradio',
            description:
                'Each language in its own script, marked with its lang, then its name in the page language. The current one is checked.',
        },
    ],
    keyboard: [
        {
            keys: ['Enter', 'Space', 'ArrowDown'],
            description: 'On the button, open the menu and focus the first language.',
        },
        { keys: ['ArrowUp'], description: 'On the button, open the menu on the last language.' },
        { keys: ['ArrowDown', 'ArrowUp'], description: 'Move through the languages, wrapping at the ends.' },
        { keys: ['Home', 'End'], description: 'Jump to the first or last language.' },
        { keys: ['Enter', 'Space'], description: 'Choose the focused language.' },
        { keys: ['Escape'], description: 'Close the menu and return focus to the button.' },
    ],
    accessibility: {
        roles: 'The button has aria-haspopup menu, aria-expanded and aria-controls. Languages are menuitemradio with aria-checked on the current one; with an href they are links. The two-language toggle is a link to the other page, with hreflang.',
        labels: 'Each language name carries its lang attribute (WCAG H58) so screen readers pronounce it; the description after it is in the page language. The menu takes the button text as its name.',
        focus: 'Opening moves focus to a language; choosing one, or Escape, returns focus to the button; Tab or a click outside closes the menu.',
        targetSize: 24,
        motion: 'The button arrow turns over when the menu opens; under prefers-reduced-motion it flips without the turn.',
    },
    behaviors: [
        {
            id: 'two-languages',
            description:
                'With two languages, renders one control named by the other language, with its lang (and hreflang when it links), and no menu.',
        },
        {
            id: 'opens-menu',
            description: 'With three or more, the button opens a menu of every language, named by the button text.',
        },
        { id: 'lang-attributes', description: "Each language's name is wrapped in an element with its lang." },
        {
            id: 'current-checked',
            description: 'The current language is the only menuitemradio with aria-checked true.',
        },
        {
            id: 'choose',
            description:
                'Choosing a language calls onChange with its lang and item; without an href the menu closes and focus returns to the button.',
        },
        {
            id: 'keyboard',
            description: 'The arrows move between languages and Escape closes the menu onto the button.',
        },
        { id: 'too-few', description: 'Fewer than two languages renders nothing.' },
        { id: 'axe-clean', description: 'Every preset passes axe-core, with the menu open too.' },
    ],
};
