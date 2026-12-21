import { COMPONENT_PHASES, ComponentMeta } from 'src/meta';

type Phase = ComponentMeta['phase'];

/**
 * The phases left out of the release, decided for 0.1.0. Their pages stay reachable by their address, so a component
 * can be built and reviewed on its page and the docs test suites keep covering Dev components, but nothing on the site
 * lists or links to them: not the navigation, the components overview, search or another component's page. The Model
 * Context Protocol server keeps the same list in `packages/mcp/src/core/types.ts`.
 */
const UNRELEASED_PHASES: Phase[] = ['Backlog', 'Dev'];

export function isReleased({ phase }: { phase: Phase }): boolean {
    return !UNRELEASED_PHASES.includes(phase);
}

/**
 * The name the site shows for a phase. User Experience Review is shown as Preview: usable, but the props may still
 * change.
 */
export function phaseLabel(phase: Phase): string {
    return phase === 'UXReview' ? 'Preview' : COMPONENT_PHASES[phase].title;
}
