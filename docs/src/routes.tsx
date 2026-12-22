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
import { componentDescription } from 'src/utils/pageHead';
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
            headTitle: `${pascalCaseToTitleCase(component.name)} component`,
            description: componentDescription(component),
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
        headTitle: 'ptrn: a USWDS design system for React and Web Components',
        description:
            'Accessible React and Web Components, design tokens and icons built on the U.S. Web Design System, with an MCP server so AI coding tools build with it correctly.',
        Component: Welcome,
        hide: true,
        hideSideNav: true,
    },
    {
        title: 'Get started',
        children: [
            {
                path: '/get-started',
                description:
                    'Install ptrn in a React app or use its Web Components in any framework: packages, setup, themes and a first component.',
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
                description:
                    'A Figma plugin that exports variables and styles as standard design token files and a stylesheet of CSS custom properties.',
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
                description:
                    'Connect the ptrn MCP server to Claude, Cursor or any assistant so it builds with real components, props and tokens, then checks its own code.',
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
                description:
                    'Every ptrn design token: color, size, radius, shadow and type, exported from the U.S. Web Design System kit in Figma to CSS custom properties.',
                Component: () => (
                    <Page>
                        <Markdown md={Tokens} />
                        <TokenCatalog />
                    </Page>
                ),
                title: 'Design tokens',
                markdown: Tokens,
            },
            {
                path: '/colors',
                description:
                    'The ptrn color palette: U.S. Web Design System color tokens in seven themes, light and dark.',
                Component: Colors,
                title: 'Colors',
                hideSideNav: true,
            },
            {
                path: '/typography',
                description:
                    'The ptrn type scale: U.S. Web Design System type tokens and font families, with the text styles for headings, body and labels.',
                Component: Typography,
                title: 'Typography',
            },
            {
                path: '/icons',
                description:
                    'Search the U.S. Web Design System icon set as React components, one import per icon, so a bundle carries only the icons it uses.',
                Component: Icons,
                title: 'Icons',
            },
            {
                path: '/styles',
                description:
                    'Load the ptrn stylesheets, pick one of seven themes in light or dark, and use U.S. Web Design System prose styles.',
                Component: Stylesheets,
                title: 'Styles',
            },
        ],
    },
    {
        title: 'Components',
        children: [
            {
                path: '/components',
                description:
                    'Accessible React and Web Components built on the U.S. Web Design System, A to Z, with live examples, props and accessibility results.',
                Component: Components,
                title: 'Components',
                navTitle: 'Overview',
            },
            ...componentRoutes.standard,
        ],
    },
    {
        title: 'Utilities',
        children: [
            {
                path: '/hooks',
                description: 'React hooks from @ptrn/react for building your own components in step with the system.',
                Component: Hooks,
                title: 'Hooks',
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
                description:
                    'Why ptrn exists, how it is built, and what is in it: a design system on U.S. Web Design System foundations, made to work with AI coding tools.',
                Component: About,
                title: 'About',
                markdown: aboutMarkdown,
                footerOnly: true,
            },
            {
                path: '/contributing',
                description: 'Set up the ptrn monorepo, build or change a component, and open a pull request.',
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
                description:
                    'How ptrn is run: who owns what, how a change gets in, how components reach stable, and how releases are numbered.',
                Component: () => (
                    <Page>
                        <Markdown md={Governance} />
                    </Page>
                ),
                title: 'Governance',
                markdown: Governance,
                footerOnly: true,
            },
            {
                path: '/changelog',
                description: 'What changed in each release of the ptrn packages.',
                Component: Changelog,
                title: 'Changelog',
                footerOnly: true,
            },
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
