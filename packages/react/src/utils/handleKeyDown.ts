import { KeyboardEvent } from 'react';
import { KeyboardEventCode } from './keyboard';

export type KeysCallback = Partial<Record<KeyboardEventCode, ((event: KeyboardEvent) => void) | null>>;

/**
 * The keys the handlers name, read from `event.key`: the character or action the key stands for, whatever physical key
 * sent it. `event.code` is the physical key, so the keypad's Enter is "NumpadEnter", and on-screen and remapped
 * keyboards often send a code that names a different key, or none.
 */
const NAMED_KEYS: Record<string, KeyboardEventCode> = {
    ' ': 'Space',
    Spacebar: 'Space',
    Enter: 'Enter',
    Escape: 'Escape',
    Esc: 'Escape',
    Tab: 'Tab',
    Backspace: 'Backspace',
    Delete: 'Delete',
    Home: 'Home',
    End: 'End',
    PageUp: 'PageUp',
    PageDown: 'PageDown',
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    Left: 'ArrowLeft',
    Right: 'ArrowRight',
    Up: 'ArrowUp',
    Down: 'ArrowDown',
};

/** The key as the handlers name it: from `event.key` for the named keys, else the code, with modifiers in front. */
export const getEventCode = (event: Pick<KeyboardEvent, 'altKey' | 'code' | 'ctrlKey' | 'key' | 'shiftKey'>) => {
    const base = NAMED_KEYS[event.key] ?? (event.code as KeyboardEventCode);
    let eventCode = base;
    if (event.ctrlKey && event.altKey && base === 'Space') eventCode = 'Ctrl+Option+Space';
    if (event.shiftKey && !eventCode.startsWith('Shift')) eventCode = `Shift+${base}` as KeyboardEventCode;

    return eventCode;
};

/**
 * Handles multiple keydown events with specific callbacks for each key.
 *
 * @param keysCallback - An object where keys are keyboard event codes and values are callback functions.
 * @returns A function that can be used as an event handler for keydown events.
 */
export function handleKeyDown(
    keysCallback: KeysCallback = {},
    { stopPropagation = false, preventDefault = false }: { stopPropagation?: boolean; preventDefault?: boolean } = {},
) {
    return (event: KeyboardEvent) => {
        const eventCode = getEventCode(event);
        const callback = keysCallback[eventCode];

        if (callback) {
            callback(event);
            if (stopPropagation) event.stopPropagation();
            if (preventDefault) event.preventDefault();
        }
        return callback ? eventCode : null;
    };
}
