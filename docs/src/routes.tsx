/* eslint-disable react/no-multi-comp */
import { Navigate } from 'react-router-dom';
import Contributing from '../../CONTRIBUTING.md?raw';
import Governance from '../../GOVERNANCE.md?raw';
import FigmaPlugin from '../../figma-plugin/README.md?raw';
import { ComponentPage } from 'components/ComponentPage';
import { Markdown } from 'components/Markdown.tsx';
import { Page } from 'components/Page';
import { Page404 } from 'components/Page404.tsx';
import { About, aboutMarkdown } from 'src/docs/about';
import AiReadiness from 'src/docs/ai-readiness.md?raw';
import { Changelog } from 'src/docs/changelog';
import { Colors } from 'src/docs/colors';
import { Components } from 'src/docs/components';
import { Hooks } from 'src/docs/hooks';
import { Icons } from 'src/docs/icons';
import Intro from 'src/docs/intro.md?raw';
import { Stylesheets } from 'src/docs/styles';
import { TokenCatalog } from 'src/docs/tokenCatalog';
import Tokens from 'src/docs/tokens.md?raw';
import { Typography } from 'src/docs/typography.tsx';
import { Welcome } from 'src/docs/welcome';
import { componentsMeta, MetaComponentName, typesMeta } from 'src/meta';
import { RouteLink } from 'src/types';
import { componentPath } from 'src/utils/links';
import { isReleased } from 'src/utils/phases';
import { pascalCaseToTitleCase } from 'src/utils/strings';

const componentRoutes = componentsMeta.reduce(
    (
        acc,
        component,
    ): {
        standard: RouteLink[];
        utility: RouteLink[];
    } => {
        acc[component.phase === 'Utility' ? 'utility' : 'standard'].push({
            path: componentPath(component.slug),
            id: component.slug,
            title: pascalCaseToTitleCase(component.name),
            Component: () => <ComponentPage componentName={component.name as MetaComponentName} />,
            hide: !!component.generated || !isReleased(component),
        });
        return acc;
    },
    { standard: [], utility: [] },
);

export const routes: RouteLink[] = [
    {
        title: '',
        path: '/',
        Component: Welcome,
        hide: true,
        hideSideNav: true,
    },
    {
        title: 'Get started',
        children: [
            {
                path: '/get-started',
                Component: () => (
                    <Page>
                        <Markdown md={Intro} />
                    </Page>
                ),
                title: 'Get started',
                navTitle: 'Overview',
                markdown: Intro,
            },
            {
                path: '/figma-plugin',
                Component: () => (
                    <Page>
                        <Markdown md={FigmaPlugin} />
                    </Page>
                ),
                title: 'Figma plugin',
                markdown: FigmaPlugin,
            },
            {
                path: '/ai-readiness',
                Component: () => (
                    <Page>
                        <Markdown md={AiReadiness} />
                    </Page>
                ),
                title: 'AI & MCP server',
                markdown: AiReadiness,
            },
        ],
    },
    {
        title: 'Foundations',
        children: [
            {
                path: '/tokens',
                Component: () => (
                    <Page>
                        <Markdown md={Tokens} />
                        <TokenCatalog />
                    </Page>
                ),
                title: 'Design tokens',
                markdown: Tokens,
            },
            { path: '/colors', Component: Colors, title: 'Colors', hideSideNav: true },
            { path: '/typography', Component: Typography, title: 'Typography' },
            { path: '/icons', Component: Icons, title: 'Icons', noIndex: true },
            { path: '/styles', Component: Stylesheets, title: 'Styles' },
        ],
    },
    {
        title: 'Components',
        children: [
            { path: '/components', Component: Components, title: 'Components', navTitle: 'Overview' },
            ...componentRoutes.standard,
        ],
    },
    {
        title: 'Utilities',
        children: [
            {
                path: '/hooks',
                Component: Hooks,
                title: 'Hooks',
                noIndex: true,
            },
            ...componentRoutes.utility,
        ],
    },
    {
        // Linked from the footer rather than the side nav, as most design system sites do with their project pages.
        title: 'Community',
        children: [
            {
                path: '/about',
                Component: About,
                title: 'About',
                markdown: aboutMarkdown,
                footerOnly: true,
            },
            {
                path: '/contributing',
                Component: () => (
                    <Page>
                        <Markdown md={Contributing} />
                    </Page>
                ),
                title: 'Contributing',
                markdown: Contributing,
                footerOnly: true,
            },
            {
                path: '/governance',
                Component: () => (
                    <Page>
                        <Markdown md={Governance} />
                    </Page>
                ),
                title: 'Governance',
                markdown: Governance,
                footerOnly: true,
            },
            { path: '/changelog', Component: Changelog, title: 'Changelog', footerOnly: true },
            // The guidelines are a section of the contributing page now; the old address still lands there.
            {
                path: '/guidelines',
                Component: () => <Navigate replace to="/contributing#code-guidelines" />,
                title: 'Guidelines',
                hide: true,
            },
        ],
    },
    {
        path: '*',
        title: 'Not found',
        hide: true,
        Component: Page404,
        noIndex: true,
    },
];

export function showUtilityComponent(component: (typeof componentsMeta)[number]) {
    const componentProps = typesMeta.find((t) => t.name === `${component.name}Props`);
    return !!componentProps?.properties?.length;
}
