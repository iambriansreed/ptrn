import { SvgAutorenew } from '@ptrn/icons/Autorenew';
import { SvgContentCopy } from '@ptrn/icons/ContentCopy';
import { Button } from '@ptrn/react/Button/Button';
import { Select } from '@ptrn/react/Select/Select';
import { sendSnackbar } from '@ptrn/react/Snackbar';
import { Tag } from '@ptrn/react/Tag/Tag';
import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { useId } from '@ptrn/react/hooks/useId';
import { componentToString, TypePropertyDemo } from '@ptrn/react/utils/demo';
import { useMemo, useState } from 'react';
import { useComponentContext } from 'components/ComponentProvider';
import { TypePropControl } from 'components/TypePropControl';
import { typesMeta } from 'src/meta';
import { pretty } from 'src/utils/pretty';
import { hasPropTypeControl, sortProps } from 'utils/typeProps';

/**
 * The demo's footer, set like the code playground's: a preset menu, a pill that opens a panel with one control per
 * editable prop, and buttons that copy the demo's code and reset it. The panel is closed until asked for, so the page
 * reads as documentation first. It is apart from the props reference (TypeProps), which used to carry a control on
 * every row, far below the demo the control changed.
 *
 * @param html - The demo's markup, on the Web Component tab. Without it, Copy code copies JSX.
 */
export function DemoControls({ props, html }: { props: TypePropertyDemo[]; html?: string }) {
    const { propState, setPropState, resetAllState, setPreset, preset, component } = useComponentContext();
    // Counts resets, to remount the controls: the icon search keeps its own text.
    const [resets, setResets] = useState(0);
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

    const copyCode = async () => {
        let code = html;
        if (!code) {
            // The handlers that wire the demo to this page are not part of the example.
            const state = Object.fromEntries(
                Object.entries(propState).filter(([, value]) => typeof value !== 'function'),
            );
            code = await pretty(componentToString(component.name, state, component.props, typesMeta), {
                parser: 'typescript',
            });
        }
        await navigator.clipboard.writeText(code);
        sendSnackbar({ text: 'Code copied to clipboard', timeout: 3000 });
    };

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
            {open && (
                <div data-demo-controls-panel id={panelId} key={resets}>
                    {!!fields.length && <div data-fields>{fields.map(control)}</div>}
                    {!!choices.length && <div data-choices>{choices.map(control)}</div>}
                    {!!switches.length && <div data-switches>{switches.map(control)}</div>}
                </div>
            )}
            <div data-demo-controls-bar>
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
                <div data-demo-actions>
                    {!!count && (
                        <Button
                            aria-controls={open ? panelId : undefined}
                            aria-expanded={open}
                            label={open ? 'Hide props' : 'Change props'}
                            onClick={() => setOpen(!open)}
                            size="x-small"
                            style={{ borderRadius: 'var(--usa-radius-pill)' }}
                            variant="secondary"
                        />
                    )}
                    <Button
                        icon={<SvgContentCopy />}
                        iconOnly
                        label="Copy code"
                        onClick={copyCode}
                        size="small"
                        variant="tertiary"
                    />
                    <Button
                        icon={<SvgAutorenew />}
                        iconOnly
                        label="Reset"
                        onClick={() => {
                            resetAllState();
                            setResets((previous) => previous + 1);
                        }}
                        size="small"
                        variant="tertiary"
                    />
                </div>
            </div>
        </div>
    );
}
