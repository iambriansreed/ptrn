import { PropsWithChildren, CSSProperties, useEffect } from 'react';
import { useRouteMeta } from 'src/utils/useRouteMeta';

interface PageProps extends PropsWithChildren {
    /** Data attributes for the page's own styles, such as `data-home`. */
    [key: `data-${string}`]: unknown;
    /** Space the page's blocks with the docs vertical rhythm (`data-flow` in root.scss). */
    flow?: boolean;
    style?: CSSProperties;
}

export function Page({ children, flow, style, ...data }: PageProps) {
    const routeMeta = useRouteMeta();

    useEffect(() => {
        if (routeMeta?.title) {
            document.title = `ptrn - ${routeMeta.title} `;
        } else {
            document.title = 'ptrn';
        }
    }, [routeMeta?.title]);

    return (
        <div data-flow={flow || undefined} data-page style={style} {...data}>
            {children}
        </div>
    );
}
