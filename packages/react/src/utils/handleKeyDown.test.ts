import { getEventCode } from './handleKeyDown';

const event = (
    key: string,
    code: string,
    modifiers: { shiftKey?: boolean; ctrlKey?: boolean; altKey?: boolean } = {},
) =>
    ({ key, code, shiftKey: false, ctrlKey: false, altKey: false, ...modifiers }) as Parameters<typeof getEventCode>[0];

describe('getEventCode', () => {
    it('names a key by what it stands for, not by the physical key', () => {
        expect(getEventCode(event('Enter', 'NumpadEnter'))).toBe('Enter');
        expect(getEventCode(event('Enter', ''))).toBe('Enter');
        expect(getEventCode(event(' ', 'Space'))).toBe('Space');
        expect(getEventCode(event('ArrowLeft', ''))).toBe('ArrowLeft');
    });

    it('falls back to the code for other keys, and puts the modifiers in front', () => {
        expect(getEventCode(event('a', 'KeyA'))).toBe('KeyA');
        expect(getEventCode(event('Tab', 'Tab', { shiftKey: true }))).toBe('Shift+Tab');
        expect(getEventCode(event(' ', 'Space', { ctrlKey: true, altKey: true }))).toBe('Ctrl+Option+Space');
    });
});
