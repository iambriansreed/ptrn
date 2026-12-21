/**
 * The keys the components name, read from `event.key`: the character or action the key stands for, whatever physical
 * key sent it. `event.code` is the physical key, so the keypad's Enter is "NumpadEnter", and on-screen and remapped
 * keyboards often send a code that names a different key, or none. Named as the React handlers name them.
 */
const NAMED_KEYS: Record<string, string> = {
    ' ': 'Space',
    Spacebar: 'Space',
    Esc: 'Escape',
    Left: 'ArrowLeft',
    Right: 'ArrowRight',
    Up: 'ArrowUp',
    Down: 'ArrowDown',
};

const KEYS = new Set([
    'Enter',
    'Escape',
    'Tab',
    'Backspace',
    'Delete',
    'Home',
    'End',
    'PageUp',
    'PageDown',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
]);

/** The key's name: Space, Enter, Escape, Tab, an arrow and the like from `event.key`, else the physical code. */
export function keyName(event: Pick<KeyboardEvent, 'code' | 'key'>): string {
    return NAMED_KEYS[event.key] ?? (KEYS.has(event.key) ? event.key : event.code);
}

/** The key's name with "Shift+" in front while Shift is held, as the React handlers name it. */
export function keyCombo(event: Pick<KeyboardEvent, 'code' | 'key' | 'shiftKey'>): string {
    const name = keyName(event);
    return event.shiftKey && !name.startsWith('Shift') ? `Shift+${name}` : name;
}
