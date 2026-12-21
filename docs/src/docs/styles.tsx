import { Page } from 'components/Page';
import { Ptrn } from 'components/Ptrn';
import { Syntax } from 'components/Syntax';
import { EXTERNAL_LINK_PROPS } from 'utils/externalLink';

export function Stylesheets() {
    return (
        <Page flow>
            <h1 data-page-title>Styles</h1>
            <p>
                The styles use the U.S. Web Design System design tokens, exported from its Design Kit in Figma as custom
                properties. There are seven themes: <code>default</code> and <code>project-theme</code> from the kit,
                and five color themes <Ptrn /> derives from <code>default</code> (<code>forest</code>,{' '}
                <code>lagoon</code>, <code>plum</code>, <code>berry</code> and <code>clay</code>), each with its own
                palette and corner shape. Every theme also has a dark version, named with <code>-dark</code> (
                <code>default-dark</code>, <code>forest-dark</code> and so on). The page uses <code>default</code> until
                a <code>data-uswds-theme</code> attribute picks another one, on the <code>html</code> element or on any
                other element.
            </p>
            <div>
                <Syntax code='<html data-uswds-theme="project-theme-dark">' language="html" />
            </div>

            <h2 title="Style providers">Providers</h2>
            <p>
                If you are using <strong>@ptrn/react</strong> React components, <code>UIProvider</code> loads the
                styles: it renders a <code>StylesProvider</code> that adds the tokens, the <code>default</code> theme
                and its dark version and the base styles to the page, and loads each other theme the first time{' '}
                <code>UIProvider</code> switches to it, so an app&apos;s bundle does not carry every theme.{' '}
                <code>UIProvider</code> sets <code>data-uswds-theme</code> on <code>html</code> from its{' '}
                <code>theme</code>. Pass <code>{'styles={{ themes: [...] }}'}</code> to load a theme at once, for a part
                of the page that sets its own <code>data-uswds-theme</code>, or <code>{'styles={false}'}</code> to load
                the stylesheets yourself.
            </p>
            <Syntax
                code={`import { UIProvider } from '@ptrn/react/UIProvider';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <UIProvider>
            <RouterProvider router={router} />
        </UIProvider>
    </StrictMode>,
);`}
                language="typescript"
            />
            <p>
                The base styles give the page its font, background, text color and link styles on a <code>body</code>{' '}
                with the <code>data-ptrn</code> attribute, so add it to the page:
            </p>
            <div>
                <Syntax code="<body data-ptrn>" language="html" />
            </div>

            <h2>Stylesheets</h2>
            <p>
                Without <strong>@ptrn/react</strong>, load the stylesheets from the <code>@ptrn/styles</code> package:
                the tokens, then one theme. Each theme file is complete, and each variable has its exact Figma name in a
                comment above it.
            </p>
            <Syntax
                code={`import '@ptrn/styles/reset.css';\nimport '@ptrn/styles/tokens.css';\nimport '@ptrn/styles/themes/default.css';`}
                language="typescript"
            />

            <h2>Custom properties plugin</h2>
            <p>
                For <Ptrn /> interface work we use the{' '}
                <a
                    href="https://marketplace.visualstudio.com/items?itemName=vunguyentuan.vscode-css-variables"
                    {...EXTERNAL_LINK_PROPS}
                >
                    CSS Variable Autocomplete
                </a>{' '}
                extension, which completes custom property names as you type. It helps when you need the exact name of a
                custom property.
            </p>
        </Page>
    );
}
