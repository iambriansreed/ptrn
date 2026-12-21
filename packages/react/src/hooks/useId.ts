// eslint-disable-next-line no-restricted-imports -- this hook is the one place the library reads React's useId
import { useId as useReactId } from 'react';

/**
 * A utility hook that generates a unique id for an element. If a default id is provided, it will use that instead.
 *
 * The generated id comes from React's `useId`, so a page rendered on the server and hydrated in the browser gets the
 * same id on both sides. React's id holds colons (`:r1:`), which are dropped so the id also works as a CSS selector.
 *
 * @param {string | undefined | null} defaultId
 * @returns {string}
 */
export function useId(defaultId?: string | null): string {
    const reactId = useReactId().replace(/:/g, '');
    return defaultId || `ptrn-${reactId}`;
}
