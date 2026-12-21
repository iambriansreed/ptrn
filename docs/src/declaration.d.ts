declare module '*.scss';
declare module '*.css';

declare module '*?raw' {
    const content: string;
    export default content;
}

/** Vite's glob import (https://vite.dev/guide/features#glob-import), typed for the eager form the site uses. */
interface ImportMeta {
    glob<T = unknown>(
        pattern: string[] | string,
        options: { eager: true; import?: string; query?: string },
    ): Record<string, T>;
}

/** The monorepo's last commit date (ISO 8601), set by `define` in vite.config.ts when the site is built. */
declare const __REPO_UPDATED__: string;
