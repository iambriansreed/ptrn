/**
 * Imports a token export from the ptrn Export Tokens Figma plugin into tokens/, and records which Figma file and which
 * version of it the tokens came from.
 *
 * Npm run tokens:import -- <export.zip | export folder | its tokens/ folder> [--figma-file <link or key>]
 *
 * - The export is the ZIP the plugin downloads, the folder it unzips to, or that folder's tokens/ folder.
 * - Every token file in the export replaces the one in tokens/, and a token file the export no longer has is removed.
 *   uswds.json, the USWDS Core cross-check record, is not part of an export and is kept.
 * - The file key comes from --figma-file, or from the manifest when the plugin recorded it (paste the file's link in the
 *   plugin panel). With a Figma personal access token in FIGMA_TOKEN, the file's name, version and last-modified time
 *   come from Figma's REST API (GET /v1/files/:key?depth=1, which works on every plan) and go into the manifest, so a
 *   build can be traced to one version of the Figma file.
 *
 * Then `npm run build` in this package regenerates the stylesheets, the typed module and the derived dark theme.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

import type { Manifest } from './dtcg.js';

/** What Figma's REST API says about a file. */
export type FigmaFileInfo = { name: string; version: string; lastModified: string };

/** The ZIP's files by path. Reads stored and deflated entries, which covers the plugin's ZIP and a re-zipped folder. */
export function readZip(buffer: Buffer): Map<string, Buffer> {
    let end = -1;
    for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65_557); i--) {
        if (buffer.readUInt32LE(i) === 0x06054b50) {
            end = i;
            break;
        }
    }
    if (end < 0) throw new Error('not a ZIP file');

    const files = new Map<string, Buffer>();
    const count = buffer.readUInt16LE(end + 10);
    let offset = buffer.readUInt32LE(end + 16);
    for (let n = 0; n < count; n++) {
        if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error('the ZIP central directory is damaged');
        const method = buffer.readUInt16LE(offset + 10);
        const size = buffer.readUInt32LE(offset + 20);
        const nameLength = buffer.readUInt16LE(offset + 28);
        const local = buffer.readUInt32LE(offset + 42);
        const name = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
        offset += 46 + nameLength + buffer.readUInt16LE(offset + 30) + buffer.readUInt16LE(offset + 32);
        if (name.endsWith('/')) continue;

        const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
        const data = buffer.subarray(start, start + size);
        if (method === 0) files.set(name, Buffer.from(data));
        else if (method === 8) files.set(name, zlib.inflateRawSync(data));
        else throw new Error(`${name} uses ZIP compression method ${method}, which the importer does not read`);
    }
    return files;
}

/** A folder's files by their path inside it, with forward slashes. */
function readFolder(dir: string): Map<string, Buffer> {
    const files = new Map<string, Buffer>();
    const walk = (current: string) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) walk(full);
            else files.set(path.relative(dir, full).split(path.sep).join('/'), fs.readFileSync(full));
        }
    };
    walk(dir);
    return files;
}

/** The key of a Figma file from its link (`figma.com/design/<key>/…`, `/file/`, `/proto/` or `/board/`) or the bare key. */
export function figmaFileKey(text: string): string | null {
    const trimmed = text.trim();
    const fromLink = trimmed.match(/figma\.com\/(?:design|file|proto|board)\/([A-Za-z0-9]{10,})/);
    if (fromLink) return fromLink[1];
    return /^[A-Za-z0-9]{10,}$/.test(trimmed) ? trimmed : null;
}

/** Asks Figma's REST API for a file's name, version and last-modified time. Throws with the reason when it cannot. */
export async function fetchFigmaFile(key: string, token = process.env.FIGMA_TOKEN): Promise<FigmaFileInfo> {
    const response = await fetch(`https://api.figma.com/v1/files/${key}?depth=1`, {
        headers: token ? { 'X-Figma-Token': token } : {},
    });
    if (!response.ok) {
        const hint = response.status === 403 && !token ? ' (set FIGMA_TOKEN to a Figma personal access token)' : '';
        throw new Error(`Figma answered ${response.status} ${response.statusText}${hint}`);
    }
    const body = (await response.json()) as { name: string; version: string; lastModified: string };
    return { name: body.name, version: body.version, lastModified: body.lastModified };
}

export type ImportOptions = {
    /** The ZIP, the folder it unzipped to, or its tokens/ folder. */
    source: string;
    /** The token folder to replace (this package's tokens/). */
    tokensDir: string;
    /** The Figma file's link or key, when the manifest does not carry it. */
    figmaFile?: string;
    /** Looks the file up in Figma; the default calls the REST API. */
    lookUp?: (key: string) => Promise<FigmaFileInfo>;
    log?: (line: string) => void;
};

/** Files kept in tokens/ although no export contains them. */
const KEPT = new Set(['uswds.json']);

export async function importFigmaExport({
    source,
    tokensDir,
    figmaFile,
    lookUp = (key) => fetchFigmaFile(key),
    log = console.log,
}: ImportOptions) {
    const all = fs.statSync(source).isDirectory() ? readFolder(source) : readZip(fs.readFileSync(source));
    // A ZIP that macOS made again from the unzipped folder carries resource forks under __MACOSX/.
    const entries = new Map([...all].filter(([name]) => !name.startsWith('__MACOSX/')));

    const manifestPath = [...entries.keys()]
        .filter((name) => name === 'manifest.json' || name.endsWith('/manifest.json'))
        .sort((a, b) => a.length - b.length)[0];
    if (!manifestPath) {
        throw new Error(
            `${source} has no tokens/manifest.json. Export with a ptrn Export Tokens version that writes token files.`,
        );
    }
    const prefix = manifestPath.slice(0, -'manifest.json'.length);
    const tokenFiles = new Map(
        [...entries]
            .filter(([name]) => name.startsWith(prefix) && name.endsWith('.json'))
            .map(([name, data]) => [name.slice(prefix.length), data] as const),
    );

    const manifest = JSON.parse(tokenFiles.get('manifest.json')!.toString('utf8')) as Manifest;
    const listed = manifest.collections.flatMap((collection) =>
        collection.file ? [collection.file] : Object.values(collection.files ?? {}),
    );
    const missing = listed.filter((file) => !tokenFiles.has(file));
    if (missing.length) throw new Error(`the manifest lists files the export does not have: ${missing.join(', ')}`);

    // Provenance: the key from the command line, else the one the plugin recorded, then the file's version from Figma.
    const key = (figmaFile && figmaFileKey(figmaFile)) || manifest.source.figmaFileKey || null;
    if (figmaFile && !figmaFileKey(figmaFile))
        throw new Error(`--figma-file ${figmaFile} is not a Figma file link or key`);
    delete manifest.source.importedBy;
    delete manifest.source.corrected;
    delete manifest.source.derived;
    if (key) {
        manifest.source.figmaFileKey = key;
        manifest.source.figmaFileUrl = `https://www.figma.com/design/${key}`;
        try {
            const info = await lookUp(key);
            manifest.source.figmaVersion = info.version;
            manifest.source.figmaLastModified = info.lastModified;
            if (info.name !== manifest.source.figmaFile) {
                log(`Note: the export says "${manifest.source.figmaFile}", Figma names that key "${info.name}".`);
            }
        } catch (error) {
            log(`Recorded the key without a version: ${(error as Error).message}.`);
        }
    } else {
        log('No Figma file key: paste the file link in the plugin panel or pass --figma-file to record one.');
    }
    tokenFiles.set('manifest.json', Buffer.from(`${JSON.stringify(manifest, null, 4)}\n`));

    // Replace the token source: remove what the export no longer has, then write every file it does.
    const existing = fs.existsSync(tokensDir) ? [...readFolder(tokensDir).keys()] : [];
    const removed = existing.filter((name) => name.endsWith('.json') && !KEPT.has(name) && !tokenFiles.has(name));
    for (const name of removed) fs.rmSync(path.join(tokensDir, name));
    for (const [name, data] of tokenFiles) {
        fs.mkdirSync(path.dirname(path.join(tokensDir, name)), { recursive: true });
        fs.writeFileSync(path.join(tokensDir, name), data);
    }

    const version = manifest.source.figmaVersion ? `, version ${manifest.source.figmaVersion}` : '';
    log(
        `Imported ${tokenFiles.size} token files (${manifest.collections.length} collections) from "${manifest.source.figmaFile}"` +
            `${version}, exported ${manifest.source.exportedAt}.`,
    );
    if (removed.length) log(`Removed ${removed.length} token files the export no longer has: ${removed.join(', ')}`);
    return { manifest, written: [...tokenFiles.keys()], removed };
}

/** The export path and the optional `--figma-file` value, in either order. */
export function importArgs(args: string[]): { source?: string; figmaFile?: string } {
    const flag = args.indexOf('--figma-file');
    const figmaFile = flag >= 0 ? args[flag + 1] : undefined;
    // Without the flag, `flag + 1` is 0: compare only when there is a flag, or the first argument is skipped.
    const source = args.find((arg, index) => !arg.startsWith('--') && (flag < 0 || index !== flag + 1));
    return { source, figmaFile };
}

const invoked = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (invoked) {
    const { source, figmaFile } = importArgs(process.argv.slice(2));
    if (!source) {
        console.error('usage: npm run tokens:import -- <export.zip | export folder> [--figma-file <link or key>]');
        process.exit(1);
    }
    const packageRoot = path.resolve(import.meta.dirname, '..');
    importFigmaExport({
        source: path.resolve(process.env.INIT_CWD ?? process.cwd(), source),
        tokensDir: path.join(packageRoot, 'tokens'),
        figmaFile,
    })
        .then(() =>
            console.log('Now run `npm run build` in @ptrn/styles to rebuild the stylesheets from the new tokens.'),
        )
        .catch((error: Error) => {
            console.error(`tokens:import: ${error.message}`);
            process.exit(1);
        });
}
