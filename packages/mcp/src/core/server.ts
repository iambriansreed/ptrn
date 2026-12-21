import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { getComponent, getTokens, listComponents, searchComponents, searchIcons } from './tools.js';
import type { Catalog } from './types.js';
import { MAX_ISSUES, validateCode } from './validate.js';

/** The longest `code` that `validate_code` takes: about 2,500 lines, ten times a large page component. */
export const MAX_CODE_LENGTH = 100_000;

const INSTRUCTIONS =
    'Builds UI with the ptrn design system (@ptrn/react, @ptrn/icons, @ptrn/styles). Look components up with ' +
    'search_components and get_component instead of guessing, use tokens instead of hardcoded values, and run ' +
    'validate_code on the result before answering. The build_ui prompt does all of this.';

function json(result: unknown) {
    return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] };
}

/** Builds an MCP server over the catalog. Transport-free, so stdio and HTTP entry points share it. */
export function createServer(catalog: Catalog, guide: string): McpServer {
    const server = new McpServer({ name: 'ptrn-mcp', version: catalog.meta.version }, { instructions: INSTRUCTIONS });
    const readOnly = { readOnlyHint: true, openWorldHint: false };

    server.registerTool(
        'list_components',
        {
            title: 'List components',
            description:
                'Lists every released ptrn component with a one-line description and its phase: Stable (production ' +
                'ready), UXReview (a preview: usable, but the API may still change) or Utility (providers and ' +
                'building blocks). Use to browse what exists. Prefer Stable components.',
            annotations: readOnly,
        },
        async () => json(listComponents(catalog)),
    );

    server.registerTool(
        'search_components',
        {
            title: 'Search components',
            description:
                'Finds ptrn components by name or purpose, best match first. Try this before writing any UI, for ' +
                'example "date picker", "modal" or "form field".',
            inputSchema: { query: z.string().max(200).describe('What the component does, or part of its name.') },
            annotations: readOnly,
        },
        async ({ query }) => json(searchComponents(catalog, query)),
    );

    server.registerTool(
        'get_component',
        {
            title: 'Get component',
            description:
                'Returns one component: description, every prop with type, allowed values and default, the import ' +
                'path, dependencies, a usage example when one exists, and its behavior spec (anatomy, keyboard ' +
                'model, accessibility requirements, tested behaviors) when it has one. A UXReview phase means a preview: ' +
                'usable, but the API may still change. Read this before using a component.',
            inputSchema: { name: z.string().max(100).describe('Component name, for example "Button".') },
            annotations: readOnly,
        },
        async ({ name }) => json(getComponent(catalog, name)),
    );

    server.registerTool(
        'search_icons',
        {
            title: 'Search icons',
            description:
                'Finds icons by name or meaning ("user", "trash", "arrow"). Returns the import path and the named ' +
                'export to use. Never invent an icon name.',
            inputSchema: { query: z.string().max(200).describe('What the icon shows or means.') },
            annotations: readOnly,
        },
        async ({ query }) => json(searchIcons(catalog, query)),
    );

    server.registerTool(
        'get_tokens',
        {
            title: 'Get design tokens',
            description:
                'USWDS design tokens as CSS variables, with their value in each theme. Call with no kind to list the groups ' +
                '(colors, spacing, typography, surface, foreground, radius, shadows and more), then call again with ' +
                'a kind. Use tokens instead of hardcoded colors and sizes.',
            inputSchema: {
                kind: z.string().max(50).optional().describe('A group from the list, for example "spacing".'),
            },
            annotations: readOnly,
        },
        async ({ kind }) => json(getTokens(catalog, kind)),
    );

    server.registerTool(
        'get_guidelines',
        {
            title: 'Get guidelines',
            description: 'Returns the rules for building UI with ptrn: setup, imports, tokens and accessibility.',
            annotations: readOnly,
        },
        async () => ({ content: [{ type: 'text' as const, text: guide }] }),
    );

    server.registerTool(
        'validate_code',
        {
            title: 'Validate code',
            description:
                'Checks TSX against the design system and reports unknown components, props or icons, values outside ' +
                "a prop's allowed set, missing required props, ptrn tokens that do not exist, hardcoded colors and " +
                'spacing that have a token, and raw HTML that has a ptrn component. With language "css" it checks a ' +
                'stylesheet (CSS or SCSS) for unknown tokens, hardcoded colors and spacing. Each issue has a ' +
                'suggested fix. Run this on generated UI and stylesheets and fix every error before answering. ' +
                `At most ${MAX_ISSUES} issues are listed; when there are more, the result has truncated: true and ` +
                'the total, so fix those and run it again.',
            inputSchema: {
                code: z
                    .string()
                    .max(MAX_CODE_LENGTH)
                    .describe(
                        `The code to check. A full file or a snippet, at most ${MAX_CODE_LENGTH.toLocaleString('en-US')} ` +
                            'characters: split a larger file and check each part.',
                    ),
                language: z
                    .enum(['tsx', 'css'])
                    .optional()
                    .describe('tsx (the default) for components, css for a CSS or SCSS stylesheet.'),
            },
            annotations: readOnly,
        },
        async ({ code, language }) => json(validateCode(catalog, code, { language })),
    );

    server.registerPrompt(
        'build_ui',
        {
            title: 'Build UI with ptrn',
            description: 'Builds the requested UI with ptrn components and tokens, then validates it.',
            argsSchema: { description: z.string().max(4000).describe('The UI to build, in plain language.') },
        },
        ({ description }) => ({
            messages: [
                {
                    role: 'user' as const,
                    content: {
                        type: 'text' as const,
                        text: [
                            `Build this UI with the ptrn design system: ${description}`,
                            '',
                            'Process:',
                            '1. Use search_components to find the components you need. Use search_icons for icons.',
                            '2. Call get_component for each component you plan to use, and use only its documented props.',
                            '3. Use tokens from get_tokens instead of hardcoded colors, sizes or spacing.',
                            '4. Write the code.',
                            '5. Run validate_code on it and fix every error and warning. Repeat until it comes back clean.',
                            '6. Reply with the final code.',
                            '',
                            guide,
                        ].join('\n'),
                    },
                },
            ],
        }),
    );

    return server;
}
