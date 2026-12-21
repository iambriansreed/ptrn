// cspell:disable
import '@ptrn/web/MenuLanguage';
import { MenuLanguageItem, MenuLanguageProps } from '@ptrn/react/MenuLanguage';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { updateComponentContext } from 'src/components/ComponentProvider';
import { action } from 'src/utils/actions';
import { attrs } from 'src/wc/demo-html';
import { useElementEvent } from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnMenuLanguage = 'ptrn-menu-language' as unknown as ComponentType<any>;
const PtrnMenuLanguageItem = 'ptrn-menu-language-item' as unknown as ComponentType<any>;

type Props = Partial<MenuLanguageProps>;

/** The React props as attributes, left out at their defaults. */
const attributes = ({ label, size, variant, placement }: Props) => ({
    label: label && label !== 'Languages' ? label : undefined,
    size: size && size !== 'medium' ? size : undefined,
    variant: variant && variant !== 'primary' ? variant : undefined,
    placement: placement && placement !== 'bottom-end' ? placement : undefined,
});

const itemAttributes = ({ label, lang, description, href, current }: MenuLanguageItem) => ({
    label,
    lang,
    description,
    href,
    current: !!current,
});

/** The React demo state as the element. Choosing a language checks it, as the React demo does. */
function MenuLanguageWc(props: Props) {
    const { languages = [] } = props;
    const ref = useElementEvent<CustomEvent<{ lang: string; label: string }>>('ptrn-change', (event) => {
        event.preventDefault();
        const chosen = languages.find((language) => language.lang === event.detail.lang);
        updateComponentContext({
            languages: languages.map((language) => ({
                ...language,
                current: language.lang === event.detail.lang || undefined,
            })),
        });
        action(`Switched to ${chosen?.description ?? event.detail.label} (${event.detail.lang})`);
    });
    return (
        <PtrnMenuLanguage {...attributes(props)} ref={ref}>
            {languages.map((language) => {
                const { current, ...rest } = itemAttributes(language);
                return <PtrnMenuLanguageItem key={language.lang} {...rest} current={current ? '' : undefined} />;
            })}
        </PtrnMenuLanguage>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function menuLanguageToHtml(props: Props) {
    const items = (props.languages ?? []).map(
        (language) => `<ptrn-menu-language-item${attrs(itemAttributes(language))}></ptrn-menu-language-item>`,
    );
    return `<ptrn-menu-language${attrs(attributes(props))}>\n${items.join('\n')}\n</ptrn-menu-language>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-menu-language>
    <ptrn-menu-language-item label="English" lang="en" current></ptrn-menu-language-item>
    <ptrn-menu-language-item label="Español" lang="es" description="Spanish"></ptrn-menu-language-item>
    <ptrn-menu-language-item label="中文" lang="zh" description="Chinese"></ptrn-menu-language-item>
    <ptrn-menu-language-item label="Tiếng Việt" lang="vi" description="Vietnamese"></ptrn-menu-language-item>
</ptrn-menu-language>

<script type="module">
    document.querySelector('ptrn-menu-language').addEventListener('ptrn-change', (event) => console.log(event.detail.lang));
</script>`;

export const menuLanguageWc: WebComponentDemo = {
    tag: 'ptrn-menu-language',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each language is a `ptrn-menu-language-item`. Choosing one fires `ptrn-change` with its `lang`; give items an `href` to load the other page, and cancel the event to switch in place instead.',
    Wrapper: MenuLanguageWc,
    toHtml: (props) => menuLanguageToHtml(props as Props),
};
