/**
 * Whether the accessibility suite (`tests/intensive/components-accessibility.spec.ts`) checks a component: axe-core on
 * its page's main example in every theme. That is every component whose page renders a demo (`hasDemo` in its meta)
 * with at least one prop to drive it; utilities such as Portal or StylesProvider have no demo to check. A "Basic usage"
 * snippet is not required: the suite scans the demo, not the snippet, so a component such as Calendar, documented by
 * its demo alone, is checked like any other.
 *
 * The suite blocks continuous integration, and the docs deploy waits for it, so every component this names has passed
 * in every theme on the published site. Its page shows a "Passed WCAG 2.1 AA" tag beside its phase, which opens what
 * the suite recorded (`components/AccessibilityTag.tsx`). The suite and the page both ask this function, so the tag
 * cannot claim a check the suite does not run.
 */
export function isAccessibilityTested(
    component: { name: string; hasDemo?: boolean },
    types: readonly { name: string; properties?: readonly unknown[] | null }[],
): boolean {
    const props = types.find((type) => type.name === `${component.name}Props`);
    // `hasDemo` mirrors `showExample` in useComponentDemo.ts: a Utility shows a demo only when its example gives a
    // `render`, so StylesProvider (no example) and UIProvider (an example of code sections only) have nothing to check.
    return !!props?.properties?.length && !!component.hasDemo;
}
