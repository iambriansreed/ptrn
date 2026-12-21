import { ButtonGroupProps } from '.';
import { ComponentExampleFn, Preset } from '-/utils/demo';

// The presets follow the USWDS button group demos: Back and Continue, and the segmented Map, Hybrid and Satellite.
export const presets: Preset<ButtonGroupProps>[] = [
    {
        label: 'Default',
        propState: {
            variant: 'default',
            buttons: [
                { label: 'Back', variant: 'secondary' },
                { label: 'Continue', variant: 'primary' },
            ],
        },
    },
    {
        label: 'Segmented',
        propState: {
            variant: 'segmented',
            buttons: [
                { label: 'Map', variant: 'primary' },
                { label: 'Hybrid', variant: 'secondary' },
                { label: 'Satellite', variant: 'secondary' },
            ],
        },
    },
    {
        label: 'Spread',
        propState: {
            variant: 'default',
            align: 'spread',
            buttons: [
                { label: 'Back', variant: 'secondary' },
                { label: 'Continue', variant: 'primary' },
            ],
        },
    },
    {
        label: 'Fill',
        propState: {
            variant: 'default',
            width: 'fill',
            buttons: [
                { label: 'Cancel', variant: 'secondary' },
                { label: 'Send', variant: 'primary' },
            ],
        },
    },
    {
        // What ButtonDock was: the actions pinned to the bottom of the screen. The demo keeps it in its box.
        label: 'Docked',
        propState: {
            variant: 'default',
            width: 'fill',
            docked: true,
            buttons: [
                { label: 'Cancel', variant: 'secondary' },
                { label: 'Send', variant: 'primary' },
            ],
        },
    },
];

/** The box a docked demo sits in: a short screen whose bottom the group pins to. */
export const DOCK_FRAME = { width: '100%', height: '200px', transform: 'translateZ(0)', overflow: 'hidden' };

export const ButtonGroupExample: ComponentExampleFn<ButtonGroupProps> = ({ action }) => ({
    containerStyle: { width: '100%' },
    defaultState: presets[0].propState,
    presets,
    // A transform makes the box the containing block of a docked (position: fixed) group, so the demo keeps it in place.
    render: ({ props, Component }) => (
        <div style={props.docked ? DOCK_FRAME : { width: '100%' }}>
            <Component
                {...props}
                buttons={(props.buttons ?? []).map((button) => ({
                    ...button,
                    onClick: () => action(`${button.label} clicked`),
                }))}
            />
        </div>
    ),
    variants: false,
});
