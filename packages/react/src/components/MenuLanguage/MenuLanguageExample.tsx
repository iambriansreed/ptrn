/* cspell:disable */
import { MenuLanguageItem, MenuLanguageProps } from '.';
import { ComponentExampleFn, Preset } from '-/utils/demo';

// The languages USA.gov offers, each written in its own script.
const MANY: MenuLanguageItem[] = [
    { label: 'English', lang: 'en', current: true },
    { label: 'العربية', lang: 'ar', description: 'Arabic' },
    { label: '简体字', lang: 'zh-Hans', description: 'Chinese, simplified' },
    { label: 'Español', lang: 'es', description: 'Spanish' },
    { label: 'Français', lang: 'fr', description: 'French' },
    { label: 'Kreyòl ayisyen', lang: 'ht', description: 'Haitian Creole' },
    { label: '한국어', lang: 'ko', description: 'Korean' },
    { label: 'Русский', lang: 'ru', description: 'Russian' },
    { label: 'Tagalog', lang: 'tl', description: 'Tagalog' },
    { label: 'Tiếng Việt', lang: 'vi', description: 'Vietnamese' },
];

export const presets: Preset<MenuLanguageProps>[] = [
    {
        label: 'Three or more languages',
        designPattern:
            'A menu of every language, each in its own script with its name in the page language after it. The current one is checked.',
        propState: { languages: MANY },
    },
    {
        label: 'Two languages',
        designPattern:
            'A site in English and Spanish: one button that names the other language, in that language. No menu to open.',
        propState: {
            languages: [
                { label: 'English', lang: 'en', current: true },
                { label: 'Español', lang: 'es', description: 'Spanish' },
            ],
        },
    },
    {
        label: 'In a header',
        designPattern: 'Small and quiet, at the right end of a header beside search, as USWDS places it.',
        propState: { languages: MANY, size: 'small', variant: 'tertiary' },
    },
    {
        label: 'On a Spanish page',
        designPattern: 'The same menu after switching: the button text and the descriptions are in Spanish.',
        propState: {
            label: 'Idiomas',
            languages: [
                { label: 'English', lang: 'en', description: 'Inglés' },
                { label: 'Español', lang: 'es', current: true },
                { label: '中文', lang: 'zh', description: 'Chino' },
                { label: 'Tiếng Việt', lang: 'vi', description: 'Vietnamita' },
            ],
        },
    },
];

export const MenuLanguageExample: ComponentExampleFn<MenuLanguageProps> = ({ action }) => ({
    defaultState: presets[0].propState,
    disableProps: ['languages', 'onChange'],
    presets,
    render: ({ props, Component, setState }) => (
        <Component
            {...props}
            onChange={(lang, item) => {
                setState({ languages: props.languages.map((l) => ({ ...l, current: l.lang === lang || undefined })) });
                action(`Switched to ${item.description ?? item.label} (${lang})`);
            }}
        />
    ),
    sections: [],
    variants: false,
});
