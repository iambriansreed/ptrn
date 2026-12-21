/**
 * The ptrn monogram, the lowercase "p" in a rounded square that the site uses as its favicon. The "p" is cut out of the
 * square (an even-odd fill) rather than painted in a second color, so the mark takes one color, `currentColor`, and
 * whatever sits behind it shows through the letter in every theme, light or dark.
 */
export function PtrnMonogram(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg aria-hidden fill="currentColor" viewBox="0 0 64 64" {...props}>
            <path
                d="M14 0H50A14 14 0 0 1 64 14V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50V14A14 14 0 0 1 14 0ZM14.55 55L14.55 9.67L25.95 9.67L25.98 14.15Q26.85 12.88 28.04 11.91Q29.23 10.94 30.6 10.3Q31.97 9.67 33.45 9.33Q34.94 9 36.41 9Q40.16 9 43.1 10.91Q46.04 12.81 47.75 16.76Q49.45 20.7 49.45 26.75Q49.45 33.2 47.51 37.2Q45.57 41.19 42.35 43.05Q39.12 44.9 35.24 44.9Q33.87 44.9 32.53 44.55Q31.2 44.2 29.99 43.5Q28.79 42.8 27.75 41.81Q26.72 40.83 25.92 39.52L25.92 55L14.55 55ZM32.37 36.68Q35.04 36.68 36.95 34.34Q38.85 32 38.85 26.82Q38.85 22.2 37 19.66Q35.14 17.12 32.37 17.12Q29.06 17.12 27.49 19.95Q25.92 22.77 25.92 26.82Q25.92 29.29 26.6 31.57Q27.29 33.84 28.71 35.26Q30.13 36.68 32.37 36.68Z"
                fillRule="evenodd"
            />
        </svg>
    );
}
