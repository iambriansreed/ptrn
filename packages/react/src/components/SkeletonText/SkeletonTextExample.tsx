import { useState, useEffect } from 'react';
import { SkeletonTextProps } from '.';
import { useTimeout } from '-/hooks/useTimeout';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<SkeletonTextProps>[] = [
    {
        label: 'Loading transition',
        propState: {
            variant: 'body-base' as SkeletonTextProps['variant'],
            lines: 3,
        },
    },
];

export const SkeletonTextExample: ComponentExample<SkeletonTextProps> = {
    render: ({ props, preset, Component }) => {
        if (preset?.label === 'Loading transition') return <SkeletonTextTransition {...props} Component={Component} />;
        return <Component {...props} />;
    },
    presets,
};

function SkeletonTextTransition({
    Component,
    ...props
}: SkeletonTextProps & {
    Component: React.ComponentType<SkeletonTextProps>;
}) {
    const loadingTimeout = useTimeout();
    const [loaded, setLoaded] = useState(false);
    useEffect(() => {
        loadingTimeout.set(() => setLoaded(true), 3000);
    }, [loadingTimeout]);
    return (
        <Component {...props}>
            {loaded && <p>The text has finished loading, so it now shows in place of the skeleton lines.</p>}
        </Component>
    );
}
