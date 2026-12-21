/**
 * Loads a React.lazy component the way rendering it would, without rendering it, so the first render of it does not
 * suspend.
 *
 * The prerender (entry-server.tsx) and the browser (main.tsx) both load the demo components before they render: a
 * component that suspends while a page is rendered on the server or hydrated in the browser shifts the ids useId hands
 * out after it, or loses its server markup to the first update above it.
 *
 * @param component - The lazy component.
 */
export async function preloadLazy(component: unknown) {
    const { _init, _payload } = component as { _init: (payload: unknown) => unknown; _payload: unknown };
    try {
        _init(_payload);
    } catch (pending) {
        // A lazy component that has not loaded yet throws the promise of its module.
        await Promise.resolve(pending).catch(() => {});
    }
}
