import 'src/components/themeModeIcon.scss';
import { useId } from '@ptrn/react/hooks/useId';

/** The eight sun rays as [x1, y1, x2, y2], each running out from just past the sun toward the edge of the box. */
const RAYS = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const at = (radius: number) => [12 + radius * Math.cos(angle), 12 + radius * Math.sin(angle)];
    return [...at(8), ...at(10.5)].map((value) => Math.round(value * 100) / 100);
});

/**
 * The light and dark mode icon: a sun in light mode and a moon in dark mode. Switching to dark pulls the rays in behind
 * the sun as it grows and a shadow slides over it, leaving a crescent; switching back runs it in reverse, the rays
 * sliding back out. The motion is in themeModeIcon.scss, and it is left out for people who ask for reduced motion.
 */
export function ThemeModeIcon({ dark }: { dark: boolean }) {
    const maskId = `theme-mode-${useId()}`;

    return (
        <svg
            aria-hidden="true"
            data-dark={dark || undefined}
            data-theme-mode-icon
            focusable="false"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
        >
            <mask height="24" id={maskId} maskUnits="userSpaceOnUse" width="24" x="0" y="0">
                <rect fill="white" height="24" width="24" />
                <circle cx="16.5" cy="6.5" data-shadow fill="black" r="7.5" />
            </mask>
            {/* The shadow masks the rays too, so the rays tucked behind the moon never show through its hollow. */}
            <g mask={`url(#${maskId})`}>
                <g data-rays fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2">
                    {RAYS.map(([x1, y1, x2, y2]) => (
                        <line key={`${x1},${y1}`} x1={x1} x2={x2} y1={y1} y2={y2} />
                    ))}
                </g>
                <circle cx="12" cy="12" data-body fill="currentColor" r="5" />
            </g>
        </svg>
    );
}
