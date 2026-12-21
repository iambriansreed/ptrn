/**
 * This script generates the SVG icons and React components from the USWDS icons in `assets/uswds`. The script is run by
 * executing the command `npm run build`.
 *
 * The script:
 *
 * 1. Reads the uswds folder to get the list of icons to include.
 * 2. Cleans up and optimizes the SVG code for each icon.
 * 3. Generates the SVG files for each icon.
 * 4. Generates the React components for each icon.
 * 5. Generates the SvgIcon component which is a lazy loaded component that renders the icon.
 * 6. Generates the meta/index.ts file which contains the icon metadata.
 * 7. Generates the index.ts file which exports the IconName and IconMeta types.
 * 8. Runs prettier on the generated files.
 * 9. Compiles the TypeScript files.
 * 10. Copies the generated JavaScript and TypeScript files to the root directory.
 * 11. Removes the src directory.
 * 12. Creates a placeholder file in the src directory.
 * 13. Outputs the completion message.
 *
 * $ npx tsx .scripts/build.ts
 */
import child_process, { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { optimize } from 'svgo';
import { transform } from '@svgr/core';
import { USWDS_PATH } from './build-config';
import { IconMeta } from './build-types';
import { addJsExtensions } from '../../../scripts/add-js-extensions.mjs';

const exec = (...commands: string[]) =>
    commands.forEach((command) => child_process.execSync(command, { stdio: 'inherit' }));

export const makeComponentName = (fileName: string) => {
    return fileName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/.svg$/, '')
        .replace(/[^a-zA-Z0-9]/g, ' ')
        .replace(/(^\w{1})|(\s+\w{1})/g, (l) => l.toUpperCase())
        .replace(/ /g, '');
};

export const makeTitle = (name: string) => {
    return name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
};

type IconData = {
    name: string;
    code?: string;
    optimized?: string;
    svg?: string;
    fileSize: number;
};

function getIconData(): IconData[] {
    const iconData = fs.readdirSync(USWDS_PATH).flatMap((file): IconData[] => {
        if (!file.endsWith('.svg')) return [];

        return [
            {
                name: makeComponentName(file),
                code: fs.readFileSync(path.join(USWDS_PATH, file), 'utf-8'),
                fileSize: fs.statSync(path.join(USWDS_PATH, file)).size,
            },
        ];
    });

    iconData.sort((a, b) => a.name.localeCompare(b.name));

    return iconData;
}

function optimizeIcons(iconData: IconData[]) {
    console.log('\noptimizing icons...');

    iconData.forEach((icon) => {
        icon.optimized = icon.optimized = optimize(icon.code!, {
            multipass: true,
            plugins: [
                'removeDimensions',
                'cleanupIds',
                'removeUselessDefs',
                'removeDesc',
                'removeTitle',
                'removeMetadata',
                'removeRasterImages',
                'removeScriptElement',
                'removeStyleElement',
                'removeXMLNS',
                'removeXMLProcInst',
                'removeXlink',
                {
                    name: 'convertColors',
                    params: {
                        currentColor: true,
                    },
                },
                {
                    name: 'prefixIds',
                    params: {
                        prefix: 'Svg' + icon.name,
                    },
                },
            ],
        }).data;

        // The USWDS files leave the fill to the page; the icons take the text color.
        icon.optimized = icon.optimized?.replace(
            '<svg ',
            `<svg data-ptrn-name="${icon.name}" fill="currentColor" xmlns="http://www.w3.org/2000/svg" `,
        );
    });
}

function createSvgs(iconData: IconData[]) {
    console.log('\ngenerating SVGs...');

    iconData.forEach((icon) => {
        if (!icon.optimized) {
            console.log('no optimized code for', icon.name);
            return;
        }

        const filePath = path.join('./', icon.name + '.svg');

        fs.writeFileSync(filePath, icon.optimized.toString());
    });
}

function generateComponent(iconData: IconData[]) {
    console.log('\ngenerating react components...');

    iconData.sort((a, b) => a.name.localeCompare(b.name));

    iconData.forEach((icon) => {
        if (!icon.optimized) {
            console.log('no optimized code for', icon.name);
            return;
        }
        const namedExport = `Svg${icon.name}`;

        const svgrOutput = transform.sync(
            icon.optimized,
            {
                plugins: ['@svgr/plugin-jsx'],
                typescript: true,
                exportType: 'named',
                namedExport,
            },
            { componentName: namedExport },
        );

        fs.writeFileSync(
            path.join('src', icon.name + '.tsx'),
            svgrOutput
                .replace('import * as React from "react";\n', '')
                .replace('export {', `${namedExport}.ptrnName = 'Icon';\nexport {`)
                .replace('{...props}', '{...props} width={width}')
                .replace(
                    'props: SVGProps<SVGSVGElement>',
                    '{width = 24, ...props}: Omit<SVGProps<SVGSVGElement>,"height">',
                ),
        );
    });

    execSync(`mkdir -p ./src/SvgIcon`);

    fs.writeFileSync(
        path.join('src', 'SvgIcon/index.tsx'),
        `
import {
  Suspense,
  lazy,
  type SVGProps,
  type LazyExoticComponent,
  type ComponentType,
} from 'react';
import type { IconName } from '../meta';

/** Each icon's module, imported the first time the icon is asked for. */
const imports: Record<IconName, () => Promise<Record<string, ComponentType>>> = {
  ${iconData.map(({ name }) => `'${name}': () => import('../${name}'),`).join('\n')}
};

/** The icons already loaded, which SvgIcon renders at once instead of through React.lazy. */
const loaded: Partial<Record<IconName, ComponentType>> = {};

/**
 * Loads an icon so SvgIcon renders it without suspending. A page rendered on the server can load the icons it shows
 * before it hydrates: an icon still loading then would suspend, and the first update above it would throw away its
 * server markup.
 *
 * @param name - The name of the icon to load.
 */
function loadIcon(name: IconName): Promise<ComponentType> {
  const icon = loaded[name];
  if (icon) return Promise.resolve(icon);
  return imports[name]().then((module) => (loaded[name] = module[\`Svg\${name}\`]));
}

const icons = Object.fromEntries(
  (Object.keys(imports) as IconName[]).map((name) => [name, lazy(() => loadIcon(name).then((icon) => ({ default: icon })))]),
) as Record<IconName, LazyExoticComponent<ComponentType>>;

/**
 * Do not use in a production setting. This is for development and demo purposes only.
 * Icons should be imported directly. \`import { SvgWork } from '@ptrn/icons/Work';\`
 *
 * @param name - The name of the icon to render.
 * @param ...props - SVGProps to pass to the icon.
 * @returns The lazy loaded icon SVG component.
 */
function SvgIcon({
  name,
  ...props
}: {
  name: IconName;
} & Omit<SVGProps<SVGSVGElement>, 'height'>) {
  // An icon loaded already renders as itself; one still loading renders through React.lazy. Both sit in the Suspense
  // boundary, so the markup is the same either way.
  const Svg = loaded[name] ?? icons[name];
  props.width = props.width || 24;

if(!Svg) {
    console.warn(\`Icon "\${name}" not found. Please check the icon name.\`);
    return null;
  }

  return (<Suspense><Svg {...props} />
    </Suspense>);
}

SvgIcon.ptrnName = 'Icon';

export { SvgIcon, loadIcon };
`,
    );

    fs.writeFileSync(path.join('src', 'index.ts'), `export * from './meta';`);

    execSync(`mkdir -p ./src/meta`);

    const previousMeta: IconMeta[] = fs.existsSync(path.join('icon-aliases.json'))
        ? JSON.parse(fs.readFileSync(path.join('icon-aliases.json'), 'utf-8'))
        : [];

    const nextMeta = iconData.map((icon): IconMeta => ({
        name: icon.name,
        title: makeTitle(icon.name),
        // leave empty if not found
        alias: previousMeta.find((previousIcon) => previousIcon.name === icon.name)?.alias || '',
    }));

    // icons without aliases
    const missingAliases = nextMeta.filter((icon) => !icon.alias);

    if (missingAliases.length > 0) {
        console.warn(
            `\n\nIcons without aliases (${missingAliases.length}): \n${missingAliases.map((icon) => `\n- ${icon.name}`)}`,
        );
    } else {
        console.info('\n\nAll icons have aliases. :)');
    }

    fs.writeFileSync(
        path.join('src', 'meta/index.ts'),
        fs.readFileSync(path.resolve('.scripts', 'build-types.ts'), 'utf-8') +
            `
export type IconName = '${iconData.map((icon) => icon.name).join("' | '")}';

export const meta: IconMeta[] = ${JSON.stringify(nextMeta)} as const;`,
    );

    fs.writeFileSync(path.join('icon-aliases.json'), `${JSON.stringify(nextMeta, null, 4)}\n`);

    exec(
        `npx prettier --log-level silent --write ./src/*.tsx`,
        `npx prettier --log-level silent --write ./src/*.ts`,
        `npx prettier --log-level silent --write ./src/**/*.tsx`,
        `npx prettier --log-level silent --write ./src/**/*.ts`,
    );
}

(async () => {
    execSync('rm -rf ./src/* && mkdir -p ./src');

    // path checks
    if (!fs.existsSync(USWDS_PATH)) throw new Error(`path does not exist: ${USWDS_PATH}`);

    const iconData = getIconData();

    optimizeIcons(iconData);

    createSvgs(iconData);

    generateComponent(iconData);

    execSync(`npx tsc`, { stdio: 'inherit' });

    // Node's ESM resolver needs explicit extensions on the emitted relative imports (`./meta`, `import('../360')`).
    const rewritten = await addJsExtensions('.', { ignore: ['node_modules', 'assets', '.scripts', 'src'] });
    console.log(`Added explicit .js extensions in ${rewritten} files`);

    execSync(`rm -rf src && mkdir -p src && touch ./src/index.ts`, { stdio: 'inherit' });

    console.log('\ngeneration complete!');
})();
