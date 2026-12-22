import { SvgAutorenew } from '@ptrn/icons/Autorenew';
import { SvgContentCopy } from '@ptrn/icons/ContentCopy';
import { SvgSearch } from '@ptrn/icons/Search';
import { Button } from '@ptrn/react/Button/Button';
import { Input } from '@ptrn/react/Input';
import { Select } from '@ptrn/react/Select/Select';
import { sendSnackbar } from '@ptrn/react/Snackbar';
import { TabGroup } from '@ptrn/react/TabGroup';
import { Tag } from '@ptrn/react/Tag/Tag';
import { Tooltip } from '@ptrn/react/Tooltip/Tooltip';
import { useId } from '@ptrn/react/hooks/useId';
import { componentToString, TypePropertyDemo } from '@ptrn/react/utils/demo';
import { useMemo, useState } from 'react';
import { useComponentContext } from 'components/ComponentProvider';
import { TypePropControl } from 'components/TypePropControl';
import { typesMeta } from 'src/meta';
import { pretty } from 'src/utils/pretty';
import { hasPropTypeControl, PROP_GROUPS, PropGroup, propGroup, sortProps } from 'utils/typeProps';

// A form this short shows every field at once, and past this many it gets a filter.
const ONE_VIEW = 6;
const FILTERED = 10;

/** The tab with every prop, which is also where the filter looks. */
const ALL = 'All';

/** Whether two values look the same in the demo: an empty field and a switch that is off are props that are not set. */
const sameValue = (a: unknown, b: unknown) => (a || a === 0 ? a : undefined) === (b || b === 0 ? b : undefined);

const isSwitch = (prop: TypePropertyDemo) => (prop.exampleType || prop.type) === 'boolean' && !prop.options;
// TypePropControl shows up to three options as radios, and more as a select.
const isChoice = (prop: TypePropertyDemo) => !!prop.options?.length && prop.options.length <= 3;

/**
 * The demo's footer, set like the code playground's: a preset menu, a pill that opens a panel with one control per
 * editable prop, and buttons that copy the demo's code and reset it. The panel is closed until asked for, so the page
 * reads as documentation first. It is apart from the props reference (TypeProps), which used to carry a control on
 * every row, far below the demo the control changed.
 *
 * The panel shows one group of props at a time, which keeps it short enough to leave the demo in view, or the props
 * that match the filter, from every group. A prop that has been changed says so and can be put back on its own.
 *
 * @param html - The demo's markup, on the Web Component tab. Without it, Copy code copies JSX.
 */
export function DemoControls({ props, html }: { props: TypePropertyDemo[]; html?: string }) {
    const { propState, setPropState, resetAllState, setPreset, preset, component } = useComponentContext();
    // Counts resets, to remount the controls: the icon search keeps its own text.
    const [resets, setResets] = useState(0);
    const [open, setOpen] = useState(false);
    const panelId = useId();

    const [filter, setFilter] = useState('');
    const [picked, setPicked] = useState<PropGroup | typeof ALL>();
    // What the demo started from: the preset last chosen, or the component's own example.
    const [base, setBase] = useState<Record<string, any>>(() => preset?.propState ?? component.defaultState ?? {});

    const editable = useMemo(() => sortProps(props.filter(hasPropTypeControl)), [props]);
    const count = editable.length;
    const isChanged = (prop: TypePropertyDemo) => !sameValue(propState?.[prop.name], base[prop.name]);

    const groups = PROP_GROUPS.filter((group) => editable.some((prop) => propGroup(prop) === group));
    const tabbed = count > ONE_VIEW && groups.length > 1;
    const pickGroup = (next: string) => {
        setPicked(next as PropGroup | typeof ALL);
        setFilter('');
    };
    const changedIn = (name: string) => editable.filter((prop) => propGroup(prop) === name && isChanged(prop)).length;
    const query = filter.trim().toLowerCase();
    const group = query || picked === ALL ? ALL : picked && groups.includes(picked) ? picked : groups[0];

    const shown = editable.filter((prop) => {
        if (query) return prop.name.toLowerCase().includes(query);
        return !tabbed || group === ALL || propGroup(prop) === group;
    });
    // Fields, radio groups and switches are different heights, so each kind has its own grid and keeps an even rhythm.
    const fields = shown.filter((prop) => !isSwitch(prop) && !isChoice(prop));
    const choices = shown.filter(isChoice);
    const switches = shown.filter(isSwitch);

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

    const control = (prop: TypePropertyDemo) => {
        const controlId = `${panelId}-${prop.name}`;
        const changed = isChanged(prop);
        const value = propState?.[prop.name];
        // Radios and the icon search carry their own names; every other control takes focus from its label.
        const Name = isChoice(prop) || prop.type === 'PtrnIcon' ? 'span' : 'label';
        return (
            <div data-changed={changed || undefined} data-control key={prop.name}>
                <div data-control-head>
                    <Name data-control-name {...(Name === 'label' && { htmlFor: controlId })}>
                        {prop.name}
                    </Name>
                    {changed ? (
                        <button
                            aria-label={`Undo ${prop.name}`}
                            data-control-undo
                            onClick={() => {
                                setPropState({ [prop.name]: base[prop.name] });
                                // The button goes with the change, so focus moves to the control it was for.
                                document.getElementById(controlId)?.focus();
                            }}
                            type="button"
                        >
                            Undo
                        </button>
                    ) : (
                        !isSwitch(prop) &&
                        prop.default !== undefined &&
                        sameValue(value, undefined) && <span data-control-default>Default: {String(prop.default)}</span>
                    )}
                </div>
                <TypePropControl
                    component={component.name}
                    id={controlId}
                    onChange={(nextValue) => setPropState({ [prop.name]: nextValue })}
                    prop={{
                        ...prop,
                        haveControl: true,
                        multiline: prop.type === 'multiline',
                        typeOptions: undefined,
                    }}
                    state={propState ?? {}}
                    value={value}
                />
            </div>
        );
    };

    return (
        <div data-demo-controls>
            {open && (
                <div data-demo-controls-panel id={panelId} key={resets}>
                    {(tabbed || count > FILTERED) && (
                        <div data-controls-nav>
                            {tabbed && (
                                <>
                                    <TabGroup
                                        label="Prop groups"
                                        onChange={pickGroup}
                                        options={[...groups, ALL].map((name) => ({
                                            value: name,
                                            label: name,
                                            badge: changedIn(name) || undefined,
                                        }))}
                                        showTrail
                                        size="small"
                                        value={group}
                                    />
                                    {/* The same groups as a menu, for a panel too narrow for the tabs. */}
                                    <div data-controls-menu>
                                        <Select
                                            aria-label="Prop group"
                                            name="prop-group"
                                            onChange={(next) => pickGroup(next as string)}
                                            options={[...groups, ALL].map((name) => ({
                                                id: name,
                                                value: name,
                                                label: changedIn(name) ? `${name} (${changedIn(name)} changed)` : name,
                                            }))}
                                            size="small"
                                            value={group}
                                        />
                                    </div>
                                </>
                            )}
                            {count > FILTERED && (
                                <Input
                                    aria-label="Find a prop"
                                    leading={<SvgSearch />}
                                    name="prop-filter"
                                    onChange={(next) => setFilter(next ?? '')}
                                    placeholder="Find a prop"
                                    size="small"
                                    value={filter}
                                />
                            )}
                        </div>
                    )}
                    {!shown.length && <p data-muted>No props match “{filter.trim()}”.</p>}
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
                        onChange={(value) => {
                            setPreset(value as string);
                            const next = presets.find((p) => p.value === value);
                            setBase(next?.propState ?? component.defaultState ?? {});
                        }}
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
                            setBase(component.defaultState ?? {});
                            setFilter('');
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
