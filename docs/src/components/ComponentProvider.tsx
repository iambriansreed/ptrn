import { DemoPreset } from '@ptrn/react/utils/demo';
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BUILD, VERSION } from 'src/meta';
import { DemoComponent } from 'src/types';
import { removeReactNodes } from 'src/utils/removeReactNodes';
import { NO_PRESET_VALUE } from 'src/utils/useComponentDemo';
import { useStoreState } from 'src/utils/useStoreState';

type ComponentContext<Props = Record<string, any>> = {
    propState: Record<string, any>;
    setPropState: (propState: Partial<Props>) => void;
    resetAllState: () => void;
    changed: boolean;
    setPreset: (presetValue?: string | null | undefined) => void;
    preset?: DemoPreset;
    component: DemoComponent;
};

const componentContext = createContext<ComponentContext>({
    propState: {},
    setPropState: () => {},
    resetAllState: () => {},
    changed: false,
    setPreset: () => {},
    component: undefined as unknown as DemoComponent,
});

export type StateUpdate<S = Record<string, unknown>> = S | ((prev: S) => S);

export const COMPONENT_STATE_EVENT = 'componentStateUpdateEvent' as const;

function componentStateUpdateEvent<S = Record<string, unknown>>(update: StateUpdate<S> | null) {
    return new CustomEvent(COMPONENT_STATE_EVENT, { detail: update });
}

export function updateComponentContext<P extends Record<string, unknown>>(update: StateUpdate<P> | null) {
    document.dispatchEvent(componentStateUpdateEvent(update));
}

export function resetComponentContext() {
    document.dispatchEvent(componentStateUpdateEvent(null));
}

function deepEqualObjects(obj1: Record<string, any>, obj2: Record<string, any>, seen = new WeakMap()): boolean {
    if (obj1 === obj2) return true;

    if (!obj1 || !obj2) return false;

    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return false;

    if (seen.has(obj1) && seen.get(obj1) === obj2) return true;
    seen.set(obj1, obj2);

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) return false;

    return keys1.every((key) => {
        if (!keys2.includes(key)) return false;
        const val1 = obj1[key];
        const val2 = obj2[key];
        if (typeof val1 === 'object' && typeof val2 === 'object' && val1 !== null && val2 !== null) {
            return deepEqualObjects(val1, val2, seen);
        }
        return val1 === val2;
    });
}

export function ComponentProvider({ children, component }: PropsWithChildren<{ component: DemoComponent }>) {
    const { name, defaultState, presets, functionProps } = component;
    const key = `ptrn-${VERSION}.${BUILD}-${name}`;

    const [propState, setPropStateBase, resetPropState] = useStoreState<Record<string, any>>(
        `${key}-prop-state`,
        defaultState,
        removeReactNodes,
    );

    const [presetValue, setPreset, resetPreset] = useStoreState<string | undefined>(`${key}-preset`, undefined);

    const preset = useMemo(
        () => presets?.find((p) => p.value === (presetValue || NO_PRESET_VALUE)),
        [presets, presetValue],
    );

    // on load we set the prop state to the saved preset state, this ensures we load the react nodes
    useEffect(() => {
        if (preset?.propState) setPropStateBase(preset?.propState);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [changed, setChanged] = useState(!deepEqualObjects(propState, defaultState));

    const resetAllState = useCallback(() => {
        setChanged(false);
        resetPropState();
        resetPreset();
    }, [resetPropState, resetPreset]);

    const setPropState = useCallback(
        (update: StateUpdate | null, presetUpdate?: boolean) => {
            if (update === null) {
                resetPropState();
                return;
            }

            const nextState = typeof update === 'function' ? update(propState) : update;

            setPropStateBase(nextState);
            setChanged(true);

            // this is a preset update so we don't want to set the preset
            if (presetUpdate) return;

            const presetStateValueUpdated =
                // if the update is a function, we don't check for preset state overlap
                typeof update === 'function' ||
                // if there is no preset, we don't check for preset state overlap
                (preset?.propState &&
                    // if the preset state is empty, we don't check for preset state overlap
                    Object.keys(preset.propState).length > 0 &&
                    // if the update overlaps with the preset state, we reset the preset to custom
                    update &&
                    // check if any property in the preset state is updated
                    Object.entries(preset.propState).some(
                        ([propName, value]) => update[propName] !== undefined && update[propName] !== value,
                    ));

            if (presetStateValueUpdated)
                // here we reset the preset to custom if the update overlaps with the preset state
                setPreset(undefined);
        },
        [propState, setPropStateBase, preset?.propState, setPreset, resetPropState],
    );

    useEffect(() => {
        const listener = (event: any) => {
            setPropState(event.detail as StateUpdate);
        };
        document.addEventListener(COMPONENT_STATE_EVENT, listener);
        return () => document.removeEventListener(COMPONENT_STATE_EVENT, listener);
    }, [setPropState, propState, preset]);

    return (
        <componentContext.Provider
            value={{
                component,
                propState,
                setPropState,
                resetAllState,
                changed,
                setPreset: (nextPresetValue) => {
                    const nextPreset = presets?.find((p) => p.value === nextPresetValue);
                    setPreset(nextPreset?.value);
                    setPropState({ ...functionProps, ...(nextPreset?.propState || defaultState) }, true);
                },
                preset,
            }}
        >
            {children}
        </componentContext.Provider>
    );
}

export function useComponentContext() {
    return useContext(componentContext);
}
