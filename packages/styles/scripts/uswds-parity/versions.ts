const parse = (version: string) => version.split('.').map(Number);

/** Only full releases: `3.14.0`, not `3.0.0-beta.5`. */
export const isStable = (version: string) => /^\d+\.\d+\.\d+$/.test(version);

export function compareVersions(a: string, b: string): number {
    const [left, right] = [parse(a), parse(b)];
    for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] - right[i];
    return 0;
}

/** The releases after `baseline` up to and including `latest`, oldest first. */
export const releasesBetween = (versions: string[], baseline: string, latest: string) =>
    versions
        .filter((v) => isStable(v) && compareVersions(v, baseline) > 0 && compareVersions(v, latest) <= 0)
        .sort(compareVersions);

/** The release just before `version`. */
export function previousRelease(versions: string[], version: string): string {
    const before = versions.filter((v) => isStable(v) && compareVersions(v, version) < 0).sort(compareVersions);
    const previous = before.at(-1);
    if (!previous) throw new Error(`No USWDS release before ${version} in the npm registry`);
    return previous;
}
