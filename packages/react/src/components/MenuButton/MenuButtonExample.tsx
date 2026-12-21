import { MenuButtonItem, MenuButtonProps } from '.';
import { ComponentExampleFn, DemoAction, Preset } from '-/utils/demo';

// Icons are given by name, as in every example: the docs page turns them into icons.
const ROW_ACTIONS: MenuButtonItem[] = [
    { label: 'Edit', leading: 'Edit' },
    { label: 'Duplicate', leading: 'ContentCopy' },
    { label: 'Archive', leading: 'Folder' },
    { label: 'Delete', leading: 'Delete' },
];

export const presets: Preset<MenuButtonProps>[] = [
    {
        label: 'Row actions (icon only)',
        designPattern: 'The "more" menu at the end of a table row or a card: icon only, opening inward.',
        propState: {
            // An icon name: the docs page turns it into the icon and lets the props table change it.
            icon: 'MoreVert',
            iconOnly: true,
            items: ROW_ACTIONS,
            label: 'Actions for Maya Patel',
            placement: 'bottom-end',
            variant: 'tertiary',
        },
    },
    {
        label: 'Labelled',
        propState: {
            items: [
                { label: 'Share', leading: 'Share' },
                { label: 'Duplicate', leading: 'ContentCopy' },
                { label: 'Archive', leading: 'Folder' },
            ],
            label: 'More actions',
        },
    },
    {
        label: 'Links, subtext and a disabled item',
        propState: {
            items: [
                { label: 'Edit profile', href: '#/profile', leading: 'Edit' },
                { label: 'Help center', href: '#/help', leading: 'Help', subText: 'Guides and contact' },
                { label: 'Export data', disabled: true, subText: 'Available on paid plans' },
                { label: 'Log out', leading: 'Logout' },
            ],
            label: 'Account',
        },
    },
];

/** Logs each chosen item in the demo's action panel, so the example shows what a click would run. */
function withActions(items: MenuButtonItem[], action: DemoAction): MenuButtonItem[] {
    return items.map((item) => (item.href ? item : { ...item, onClick: () => action(`${item.label} chosen`) }));
}

export const MenuButtonExample: ComponentExampleFn<MenuButtonProps> = ({ action }) => ({
    defaultState: presets[0].propState,
    disableProps: ['items'],
    presets,
    render: ({ props, Component }) => <Component {...props} items={withActions(props.items, action)} />,
    sections: [],
    variants: false,
});
