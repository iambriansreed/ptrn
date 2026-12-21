export type Prop = {
    name: string;
    required: boolean;
    description: string;
    /** Type as TypeScript source, for example `boolean` or `'small' | 'large'`. */
    type: string;
    /** Allowed values when the type is a union of literals. */
    options?: string[];
    default?: unknown;
};

/** An object type a component's props name, such as the items of an array prop. */
export type PropType = {
    name: string;
    description: string;
    props: Prop[];
};

/**
 * Where a component is in its lifecycle, from its `@phase` JSDoc tag. `Stable` is production ready, `UXReview` is
 * offered as a preview (usable, but the API may still change), and `Utility` is a building block or provider. `Backlog`
 * and `Dev` components are not released: the catalog leaves them out (see `UNRELEASED_PHASES`).
 */
export type ComponentPhase = 'Backlog' | 'Dev' | 'Stable' | 'UXReview' | 'Utility';

/**
 * The phases left out of the release, decided for 0.1.0: the catalog, the tools and the agent docs offer Stable,
 * UXReview (as a preview) and Utility components only. The docs site keeps the same list in
 * `docs/src/utils/phases.ts`.
 */
export const UNRELEASED_PHASES: readonly ComponentPhase[] = ['Backlog', 'Dev'];

export type Component = {
    name: string;
    slug: string;
    description: string;
    phase: ComponentPhase;
    /** Import path, for example `@ptrn/react/Button`. */
    import: string;
    dependencies: string[];
    /**
     * The HTML element the component passes unlisted attributes on to (`button` for Button, so `type` and `form` work),
     * or the element it renders by default when `as` can change it. Absent when it passes nothing on, and in catalogs
     * built before it was added.
     */
    element?: string;
    /** Example JSX from the docs, when the component has one. */
    usage?: string;
    props: Prop[];
    /**
     * The object types its props name, with their fields: the item of an array prop (`SelectOption` for `options`) and
     * the types those fields name in turn. Absent when no prop names one, and in catalogs built before it was added.
     */
    types?: PropType[];
    /** The behavior specification from the component's `spec.ts`, when it has one. */
    spec?: ComponentSpec;
};

/** Mirrors `ComponentSpec` in @ptrn/react's `src/types/meta.ts`. */
export type ComponentSpec = {
    name: string;
    summary: string;
    anatomy: { part: string; role?: string; description: string }[];
    keyboard: { keys: string[]; description: string }[];
    accessibility: { roles: string; labels: string; focus: string; targetSize?: number; motion?: string };
    behaviors: { id: string; description: string }[];
};

export type Icon = {
    name: string;
    title: string;
    /** Search synonyms. */
    alias: string;
    /** Import path, for example `@ptrn/icons/Person`. */
    import: string;
    /** Named export, for example `SvgPerson`. */
    export: string;
};

export type Token = {
    /** CSS custom property, including the leading dashes. */
    name: string;
    /** Group, the first word after the USWDS prefixes (`color`, `spacing`, `font`, `component`). */
    kind: string;
    /** Value in the `default` USWDS theme (or the only value, for a token no theme changes). */
    value: string;
    /** Values in the other themes (every `data-uswds-theme` value but `default`), where they differ. */
    themes?: Record<string, string>;
    description: string;
};

export type Meta = {
    /** `@ptrn/react` version the data was built from. */
    version: string;
    generated: string;
};

export type Catalog = {
    meta: Meta;
    components: Component[];
    icons: Icon[];
    tokens: Token[];
};
