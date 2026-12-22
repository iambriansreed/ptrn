import { Select } from '@ptrn/react/Select/Select';
import { Tag } from '@ptrn/react/Tag/Tag';
import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { useId } from '@ptrn/react/hooks/useId';
import { TypePropertyDemo } from '@ptrn/react/utils/demo';
import { useMemo, useState } from 'react';
import { useComponentContext } from 'components/ComponentProvider';
import { TypePropControl } from 'components/TypePropControl';
import { hasPropTypeControl, sortProps } from 'utils/typeProps';

/**
 * The controls that change the demo, directly under it: a preset menu, and a panel with one control per editable prop.
 * The panel is closed until asked for, so the page reads as documentation first. It is apart from the props reference
 * (TypeProps), which used to carry a control on every row, far below the demo the control changed.
 */
export function DemoControls({ props }: { props: TypePropertyDemo[] }) {
    const { propState, setPropState, setPreset, preset, component } = useComponentContext();
    const [open, setOpen] = useState(false);
    const panelId = useId();

    // Fields, radio groups and switches are different heights, so each kind sits in its own grid and keeps an even rhythm.
    const { fields, choices, switches } = useMemo(() => {
        const editable = sortProps(props.filter(hasPropTypeControl));
        const isSwitch = (prop: TypePropertyDemo) => (prop.exampleType || prop.type) === 'boolean' && !prop.options;
        // TypePropControl shows up to three options as radios, and more as a select.
        const isChoice = (prop: TypePropertyDemo) => !!prop.options?.length && prop.options.length <= 3;
        return {
            fields: editable.filter((prop) => !isSwitch(prop) && !isChoice(prop)),
            choices: editable.filter(isChoice),
            switches: editable.filter(isSwitch),
        };
    }, [props]);

    const count = fields.length + choices.length + switches.length;
    const presets = component.presets?.filter((p) => !p.hideDemoOption) ?? [];

    if (!count && !presets.length) return null;

    const control = (prop: TypePropertyDemo) => (
        <div data-control key={prop.name}>
            <span data-control-name>{prop.name}</span>
            <TypePropControl
                onChange={(nextValue) => setPropState({ [prop.name]: nextValue })}
                prop={{
                    ...prop,
                    haveControl: true,
                    multiline: prop.type === 'multiline',
                    typeOptions: undefined,
                }}
                value={propState?.[prop.name]}
            />
        </div>
    );

    return (
        <div data-demo-controls>
            <div data-demo-controls-bar>
                {!!count && (
                    <button
                        aria-controls={panelId}
                        aria-expanded={open}
                        data-toggle
                        onClick={() => setOpen(!open)}
                        type="button"
                    >
                        Change props
                    </button>
                )}
                {!!presets.length && (
                    <Select
                        aria-label="Preset"
                        menuWidth="max-content"
                        name="preset-select"
                        onChange={(value) => setPreset(value as string)}
                        options={presets.map((p) => ({
                            label: p.label,
                            value: p.value,
                            id: p.value,
                            trailing: p.designPattern ? (
                                <Tooltip label={typeof p.designPattern === 'string' ? p.designPattern : ''}>
                                    {(triggerProps) => (
                                        <Tag {...triggerProps} color="info" label="Design pattern" size="x-small" />
                                    )}
                                </Tooltip>
                            ) : null,
                        }))}
                        placeholder="Select preset"
                        size="small"
                        value={preset?.value}
                    />
                )}
            </div>
            <div data-demo-controls-panel hidden={!open} id={panelId}>
                {open && !!fields.length && <div data-fields>{fields.map(control)}</div>}
                {open && !!choices.length && <div data-choices>{choices.map(control)}</div>}
                {open && !!switches.length && <div data-switches>{switches.map(control)}</div>}
            </div>
        </div>
    );
}
