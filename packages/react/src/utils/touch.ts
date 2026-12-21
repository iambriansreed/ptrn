/** How long after a touch the mouse and focus events a browser fires for it still count as part of that touch. */
const TOUCH_WINDOW_MS = 1000;

let lastTouch = -Infinity;
let listening = false;

const record = (event: PointerEvent) => {
    lastTouch = event.pointerType === 'touch' ? performance.now() : -Infinity;
};

/**
 * Starts watching pointers, once per page: a capture listener on the document, so it sees every press before any
 * component handler runs.
 */
export function watchTouch() {
    if (listening || typeof document === 'undefined') return;
    listening = true;
    document.addEventListener('pointerdown', record, { capture: true, passive: true });
    document.addEventListener('pointerup', record, { capture: true, passive: true });
    // A mouse that moves is a mouse again, so a hover right after a tap (a laptop with a touch screen) still shows.
    document.addEventListener('pointermove', record, { capture: true, passive: true });
}

/**
 * Whether the page was just touched. A tap fires mouseover (and on some browsers focus) on what it lands on, with no
 * mouseleave to follow until something else is tapped, so hover-only UI such as a tooltip checks this and stays
 * hidden.
 */
export function touchedRecently() {
    return performance.now() - lastTouch < TOUCH_WINDOW_MS;
}
