/**
 * ESLint rule: an exported type alias or interface may not share its name with one exported from another file in the
 * same package. A type that is not exported can reuse any name.
 *
 * Why: the docs meta (`packages/react/.scripts/types-meta.ts`) looks types up by name, so two exported types with one
 * name collide there, and a consumer who imports both has to rename one.
 *
 * ESLint lints one file at a time, so the rule builds its own index of the package: it globs `files` under `root` and
 * parses each match with the typescript-eslint parser (no type information, so it stays fast). Parsed files are cached
 * by modification time, so an editor that keeps ESLint running sees renames on the next save. The file being linted is
 * read from ESLint's own AST, unsaved edits included.
 *
 * Counted as an exported type: `export type X`, `export interface X`, `export default interface X` and a local type
 * exported by name (`type X = …; export { X }`, `export type { X }`), by its declared name. Re-exports from another
 * module (`export { X } from './x'`, `export *`) are not declarations and are not counted.
 */
import fs from 'node:fs';
import path from 'node:path';

import tsEslint from 'typescript-eslint';

const DEFAULT_FILES = ['**/*.{ts,tsx,mts,cts}'];
const DEFAULT_EXCLUDE = ['**/node_modules/**', '**/dist/**'];

/** A file's parse, keyed by path: `{ mtimeMs, names: string[] }`. */
const parsed = new Map();

const TYPE_DECLARATIONS = new Set(['TSInterfaceDeclaration', 'TSTypeAliasDeclaration']);

/**
 * The exported type aliases and interfaces of one module, as `{ name, node }`, where `node` is what a report should
 * point at: the declaration's name, or the specifier of a local `export { X }`.
 */
export function exportedTypes(program) {
    const local = new Map();
    for (const statement of program.body) {
        if (TYPE_DECLARATIONS.has(statement.type)) local.set(statement.id.name, statement);
    }

    const found = [];
    for (const statement of program.body) {
        if (statement.type === 'ExportNamedDeclaration' || statement.type === 'ExportDefaultDeclaration') {
            const { declaration } = statement;
            if (declaration && TYPE_DECLARATIONS.has(declaration.type)) {
                found.push({ name: declaration.id.name, node: declaration.id });
            }
        }
        if (statement.type === 'ExportNamedDeclaration' && !statement.source) {
            for (const specifier of statement.specifiers) {
                const name = specifier.local.name;
                if (local.has(name)) found.push({ name, node: specifier });
            }
        }
    }
    return found;
}

function namesInFile(file) {
    let stat;
    try {
        stat = fs.statSync(file);
    } catch {
        parsed.delete(file);
        return [];
    }
    const cached = parsed.get(file);
    if (cached && cached.mtimeMs === stat.mtimeMs) return cached.names;

    let names = [];
    try {
        const { ast } = tsEslint.parser.parseForESLint(fs.readFileSync(file, 'utf8'), {
            jsx: file.endsWith('x'),
            loc: true,
            range: true,
            filePath: file,
        });
        names = [...new Set(exportedTypes(ast).map(({ name }) => name))];
    } catch {
        // A file that does not parse gets its own parse error from ESLint; it just declares nothing here.
    }
    parsed.set(file, { mtimeMs: stat.mtimeMs, names });
    return names;
}

/**
 * How long an index is reused before the package is globbed again. A CLI run lints hundreds of files in a few seconds,
 * and re-globbing for each one costs more than every rule but the slowest; an editor gets a fresh index on the next
 * lint after this.
 */
const INDEX_TTL_MS = 1000;

/** The last index built for each set of options: `{ builtAt, index }`. */
const indexes = new Map();

/** Every file of the package that exports a type of each name, for the files `files` matches under `root`. */
function packageIndex(root, files, exclude) {
    const key = JSON.stringify([root, files, exclude]);
    const cached = indexes.get(key);
    if (cached && Date.now() - cached.builtAt < INDEX_TTL_MS) return cached.index;

    const index = new Map();
    for (const relative of fs.globSync(files, { cwd: root, exclude })) {
        const file = path.join(root, relative);
        for (const name of namesInFile(file)) {
            if (!index.has(name)) index.set(name, []);
            index.get(name).push(file);
        }
    }
    indexes.set(key, { builtAt: Date.now(), index });
    return index;
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
    meta: {
        type: 'problem',
        docs: {
            description: 'Disallow two files of a package exporting a type alias or interface with the same name',
        },
        schema: [
            {
                type: 'object',
                properties: {
                    root: { type: 'string' },
                    files: { type: 'array', items: { type: 'string' } },
                    exclude: { type: 'array', items: { type: 'string' } },
                },
                additionalProperties: false,
            },
        ],
        messages: {
            duplicate:
                'Exported type `{{name}}` is also exported from {{others}}. Rename one, or stop exporting it if it is only used in its own file.',
        },
    },
    create(context) {
        const options = context.options[0] ?? {};
        const root = options.root ?? context.cwd;
        const files = options.files ?? DEFAULT_FILES;
        const exclude = options.exclude ?? DEFAULT_EXCLUDE;
        const filename = path.resolve(context.filename);

        return {
            'Program:exit'(program) {
                const own = exportedTypes(program);
                if (!own.length) return;
                const index = packageIndex(root, files, exclude);
                for (const { name, node } of own) {
                    const others = (index.get(name) ?? []).filter((file) => file !== filename);
                    if (!others.length) continue;
                    context.report({
                        node,
                        messageId: 'duplicate',
                        data: {
                            name,
                            others: others.map((file) => path.relative(root, file)).join(', '),
                        },
                    });
                }
            },
        };
    },
};

export default {
    meta: { name: 'ptrn' },
    rules: { 'unique-exported-type-names': rule },
};
