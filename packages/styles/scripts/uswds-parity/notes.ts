/**
 * Reads the changes out of USWDS release notes. Each release lists its features and fixes in tables with the columns
 * Package, A11y, Breaking, Markup change and Description, one change to a row.
 */

export type Note = {
    title: string;
    detail: string;
    packages: string[];
    breaking: boolean;
    accessibility: boolean;
    markup: boolean;
};

const cells = (line: string) =>
    line
        .trim()
        .replace(/^\||\|$/g, '')
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim());

/** Plain text without thanks, upstream issue numbers and links, so nothing pings or links back to USWDS. */
const plain = (text: string) =>
    text
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/Thanks,? (?:to )?@[^!.]*[!.]/g, '')
        .replace(/\((?:#\d+(?:, )?)+\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/@(?=[a-z\d])/gi, '')
        .replace(/✏️\s*/gu, '')
        .replace(/\s+/g, ' ')
        .trim();

export function parseNotes(markdown: string): Note[] {
    const notes: Note[] = [];
    let columns: string[] | null = null;
    for (const line of markdown.split(/\r?\n/)) {
        if (!line.trim().startsWith('|')) {
            columns = null;
            continue;
        }
        const row = cells(line);
        if (!columns) {
            columns = row.map((cell) => cell.toLowerCase());
            continue;
        }
        if (row.every((cell) => /^:?-+:?$/.test(cell))) continue;
        const at = (name: string) => row[columns!.indexOf(name)] ?? '';
        // Other tables in the notes, such as the dependency lists, have no Package and Description columns.
        if (!columns.includes('package') || !columns.includes('description')) continue;
        const description = at('description');
        const [, bold, rest] = description.match(/^\*\*(.+?)\*\*(.*)$/s) ?? [];
        const yes = (name: string) => /^yes/i.test(at(name));
        notes.push({
            title: plain(bold ?? description.split(/(?<=\.)\s/)[0]).replace(/\.$/, ''),
            detail: plain(rest ?? description),
            packages: [...at('package').matchAll(/`([^`]+)`/g)].map((match) => match[1]),
            breaking: yes('breaking'),
            accessibility: yes('a11y'),
            markup: yes('markup change'),
        });
    }
    return notes;
}
