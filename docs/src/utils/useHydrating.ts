import { startTransition, useEffect, useState } from 'react';

/** Set by main.tsx while React hydrates a prerendered page, and cleared by Root once it has. */
export const hydration = { active: false };

/**
 * True while a page is rendered on the server (.scripts/prerender.ts) and while the browser hydrates that markup, then
 * false. A value only the browser knows (saved settings, the address's query) waits for that second render, so the
 * hydrated markup still matches the server's.
 *
 * The second render is a transition: React finishes hydrating the Suspense boundaries below first. A plain update would
 * reach them before they hydrate, and they would throw their server markup away.
 */
export function useHydrating() {
    const [hydrating, setHydrating] = useState(() => typeof window === 'undefined' || hydration.active);

    useEffect(() => {
        if (hydrating) startTransition(() => setHydrating(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return hydrating;
}
