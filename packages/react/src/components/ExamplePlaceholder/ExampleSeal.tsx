/**
 * A made-up agency seal for the site chrome demos (NavigationTop, Footer, Identifier). It is decorative: the agency
 * name always sits beside it.
 */
export function ExampleSeal({
    color = 'var(--theme-color-primary-dark)',
    size = 40,
}: {
    color?: string;
    size?: number;
}) {
    return (
        <svg aria-hidden data-example-seal height={size} viewBox="0 0 40 40" width={size}>
            <circle cx="20" cy="20" fill={color} r="20" />
            <circle cx="20" cy="20" fill="none" r="16" stroke="white" strokeDasharray="2 2" strokeWidth="1.5" />
            <path d="M20 10l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L20 24.8 14.1 28l1.3-6.5-4.9-4.6 6.6-.8z" fill="white" />
        </svg>
    );
}
