import { ComponentSpec } from '-/types/meta';

/**
 * What MenuButton is made of, how the keyboard drives it, what it owes assistive technology, and the behaviors every
 * implementation must pass. The tests register one case per behavior id, the docs render it and the MCP serves it.
 */
export const spec: ComponentSpec = {
    name: 'MenuButton',
    summary:
        'A button that opens a menu of actions, like the "more" menu on a table row, and runs or follows the item chosen.',
    anatomy: [
        {
            part: 'button',
            role: 'button',
            description:
                'A Button with aria-haspopup menu. A labelled button shows an arrow after its text; an icon-only one shows the icon, with its label as the tooltip.',
        },
        {
            part: 'menu',
            role: 'menu',
            description: 'A Menu panel under the button, rendered only while open, named by the button label.',
        },
        {
            part: 'item',
            role: 'menuitem',
            description: 'One action: a link when it has href, otherwise it runs onClick. A disabled item is skipped.',
        },
    ],
    keyboard: [
        { keys: ['Enter', 'Space', 'ArrowDown'], description: 'On the button, open the menu on the first item.' },
        { keys: ['ArrowUp'], description: 'On the button, open the menu on the last item.' },
        { keys: ['ArrowDown', 'ArrowUp'], description: 'In the menu, move to the next or previous item, wrapping.' },
        { keys: ['Home', 'End'], description: 'In the menu, move to the first or last item.' },
        { keys: ['Enter', 'Space'], description: 'In the menu, choose the focused item.' },
        { keys: ['Escape'], description: 'Close the menu and return focus to the button.' },
        { keys: ['Tab'], description: 'Close the menu and move on.' },
    ],
    accessibility: {
        roles: 'The button has aria-haspopup menu, aria-expanded, and aria-controls naming the menu while it is open. The menu has role menu and its items role menuitem; a disabled item has aria-disabled.',
        labels: 'The button needs a label: shown as text, or as the tooltip and accessible name of an icon-only button. The menu takes menuLabel, else aria-label, else the label.',
        focus: 'Opening moves focus into the menu (roving tabindex), and choosing an item or Escape returns it to the button. Escape stops at the menu, so a menu inside a Modal closes without closing the modal.',
        targetSize: 44,
    },
    behaviors: [
        { id: 'closed-by-default', description: 'The menu is not rendered and the button is collapsed.' },
        {
            id: 'opens-on-click',
            description:
                'Clicking the button opens the menu, marks the button expanded, points aria-controls at it, and focuses the first item.',
        },
        {
            id: 'choose-item',
            description: 'Clicking an item runs its onClick, closes the menu and returns focus to the button.',
        },
        { id: 'link-item', description: 'An item with href renders as a link menuitem.' },
        {
            id: 'disabled-item',
            description: 'A disabled item has aria-disabled, is skipped by the arrows and cannot be chosen.',
        },
        {
            id: 'keyboard',
            description:
                'ArrowDown opens on the first item and ArrowUp on the last, the arrows wrap, Home and End jump, and Enter chooses.',
        },
        { id: 'escape-closes', description: 'Escape closes the menu, refocuses the button and does not bubble out.' },
        { id: 'outside-click-closes', description: 'A click outside the button and the menu closes it.' },
        { id: 'disabled', description: 'A disabled button does not open.' },
        {
            id: 'labelled',
            description:
                'The menu is named by the label, or by menuLabel when given; an icon-only button is named by its label; a labelled button shows the arrow.',
        },
        { id: 'axe-clean', description: 'Every preset passes axe-core, closed and open.' },
    ],
};
