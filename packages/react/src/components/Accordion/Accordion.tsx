import './accordion.scss';
import { SvgExpandLess } from '@ptrn/icons/ExpandLess';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { useId } from '-/hooks/useId';

export type AccordionSection = {
    /**
     * The content of the accordion.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The title of the accordion.
     *
     * @required
     */
    title: string;
    /** The subtitle of the accordion. */
    subtitle?: string;
    /** The leading element to display in the accordion header. */
    leading?: ReactNode;
    /** The trailing element to display in the accordion header. */
    trailing?: ReactNode;
    /**
     * If the accordion is initially open.
     *
     * This is ignored if the accordion section disabled property is true.
     *
     * @default false
     */
    isOpen?: boolean;
    /**
     * Indicates whether the accordion is disabled.
     *
     * @default false
     */
    disabled?: boolean;
    /**
     * The unique identifier for the accordion item.
     *
     * If not provided it will be generated automatically.
     */
    id?: string;
};

export type AccordionProps = {
    /**
     * Array of accordion sections
     *
     * @type Array<AccordionSection>
     * @required
     */
    items: AccordionSection[];
    /**
     * If true only one accordion section can be opened at a time
     *
     * @default true
     */
    singleOpen?: boolean;
};

/**
 * A vertical stack of collapsible panels. Customers can expand or collapse each panel on its own to show or hide its
 * content.
 *
 * @example
 *     import { Accordion } from '@ptrn/react/Accordion';
 *
 *     <div style={{ width: 400 }}>
 *         <Accordion
 *             singleOpen={true}
 *             items={[
 *                 {
 *                     id: 1,
 *                     title: 'How do I reset my password?',
 *                     subtitle: 'Account',
 *                     children:
 *                         'Select Forgot password on the sign-in page. We will email you a link to choose a new password.',
 *                 },
 *                 {
 *                     id: 2,
 *                     title: 'Can I change my plan later?',
 *                     subtitle: 'Billing',
 *                     children:
 *                         'Yes. Go to Settings, then Billing, and choose a new plan. The change starts on your next billing date.',
 *                 },
 *             ]}
 *         />
 *     </div>;
 *
 * @uswds Accordion
 * @name Accordion
 * @phase Stable
 */
export function Accordion({ items: itemsProp, singleOpen = true }: AccordionProps) {
    // From useId rather than a random string, so the ids match when a server-rendered page hydrates.
    const baseId = useId();
    const items = useMemo(
        () =>
            itemsProp.map((item, index) => ({
                ...item,
                id: item.id || `accordion-item-${baseId}-${index}`,
                isOpen: item.disabled ? false : item.isOpen || false,
            })),
        [itemsProp, baseId],
    );

    const [openSections, setOpenSections] = useState<string[]>(() => {
        return items.filter((item) => item.isOpen).map((item) => item.id);
    });

    useEffect(() => {
        // Update open sections based on the items prop
        setOpenSections(items.filter((item) => item.isOpen).map((item) => item.id));
    }, [items]);

    const toggleOpen = (itemId: string) => () =>
        setOpenSections((prev) => {
            const isSectionOpen = prev.includes(itemId);

            // If singleOpen is true, reset activeItems to only include the clicked item or empty if it was already active
            if (singleOpen) return isSectionOpen ? [] : [itemId];

            // If singleOpen is false, toggle the clicked item and keep others active
            return isSectionOpen ? prev.filter((activeItemId) => activeItemId !== itemId) : [...prev, itemId];
        });

    return (
        <div data-ptrn="accordion">
            {items.map(({ children, title, subtitle: subtitle, leading, trailing, disabled, id }, index) => {
                const isOpen = openSections.includes(id);
                return (
                    <section data-disabled={disabled || undefined} data-ptrn="accordion-item" id={id} key={id || index}>
                        <button
                            aria-controls={`${id}-content`}
                            aria-expanded={isOpen}
                            data-header
                            disabled={disabled || undefined}
                            onClick={!disabled ? toggleOpen(id) : undefined}
                        >
                            {leading && <span data-leading>{leading}</span>}
                            <span data-title-subtitle>
                                <span data-title>{title}</span>
                                {subtitle && <span data-subtitle>{subtitle}</span>}
                            </span>
                            {trailing && <span data-trailing>{trailing}</span>}
                            <span data-arrow>{isOpen ? <SvgExpandLess /> : <SvgExpandMore />}</span>
                        </button>
                        {isOpen && (
                            <div data-content id={`${id}-content`}>
                                {children}
                            </div>
                        )}
                        <span data-divider />
                    </section>
                );
            })}
        </div>
    );
}
