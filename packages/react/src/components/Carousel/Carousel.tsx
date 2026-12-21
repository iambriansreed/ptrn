import './carousel.scss';
import { SvgChevronLeft } from '@ptrn/icons/ChevronLeft';
import { SvgChevronRight } from '@ptrn/icons/ChevronRight';
import { Children, CSSProperties, ReactNode, UIEvent, useMemo, useRef, useState } from 'react';
import { Button } from '-/components/Button';
import { PageControl } from '-/components/PageControl';
import { useTimeout } from '-/hooks/useTimeout';
import { cssWithVars } from '-/utils/cwv';
import { handleKeyDown } from '-/utils/handleKeyDown';

export type CarouselProps = {
    /**
     * A label for the carousel for screen readers.
     *
     * @example
     *     Featured stories
     *
     * @required
     */
    label: string;
    /**
     * The content of the carousel.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The width of each item/child.
     *
     * If a number is provided, it is treated as pixels.
     *
     * If a string is provided, it is treated as a width value, such as %, px, em or rem.
     *
     * If a percentage (%) is provided, the item is sized based on the carousel container's width.
     *
     * @default 80%
     *
     * @type string
     */
    itemWidth?: number | string;
    /**
     * The gap between items in pixels.
     *
     * @default 16
     */
    gap?: number;
    /** Additional styles to apply to the carousel container. */
    style?: CSSProperties;
};

/**
 * A carousel component for displaying a horizontal list of items with navigation controls.
 *
 * @example
 *     import { Carousel } from '@ptrn/react/Carousel';
 *
 *     <Carousel label="Featured stories" itemWidth="50%">
 *         <ExamplePlaceholder>Slide 1</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 2</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 3</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 4</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 5</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 6</ExamplePlaceholder>
 *         <ExamplePlaceholder>Slide 7</ExamplePlaceholder>
 *     </Carousel>;
 *
 * @name Carousel
 * @phase Stable
 * @ptrnOnly
 */

export function Carousel({
    label = 'carousel',
    children,
    itemWidth: widthProp = '80%',
    gap: gapProp,
    style,
}: CarouselProps) {
    const gap = gapProp || 16;
    const widthValue = typeof widthProp === 'number' ? `${widthProp}px` : widthProp;

    const containerRef = useRef<HTMLDivElement | null>(null);

    const [currentIndex, setCurrentIndex] = useState(0);

    const { items, total } = useMemo(() => {
        const nextItems = Children.toArray(children);
        return {
            items: nextItems,
            total: nextItems.length,
        };
    }, [children]);

    // The slide a button or arrow key is scrolling to. While it is set, scrolling on the way there does not move the
    // active slide back and forth; it clears on arrival, or after a moment if the user takes over the scroll.
    const target = useRef<number | null>(null);
    const targetTimeout = useTimeout();
    const frame = useRef(0);

    const goTo = (index: number) => {
        const next = Math.max(0, Math.min(total - 1, index));
        setCurrentIndex(next);
        target.current = next;
        targetTimeout.set(() => (target.current = null), 1000);
        // Side effects stay out of the state updater, which StrictMode runs twice.
        const nextElement = containerRef.current?.children[next] as HTMLElement | undefined;
        nextElement?.focus({ preventScroll: true });
        nextElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    };

    const setCurrent = (dir: 'next' | 'prev') => () => goTo(currentIndex + (dir === 'next' ? 1 : -1));

    // The slide the row rests on: the first at the start, the last at the end, else the one nearest the middle.
    const restingIndex = (scroller: HTMLElement) => {
        const slides = Array.from(containerRef.current?.children ?? []) as HTMLElement[];
        if (!slides.length) return 0;
        if (scroller.scrollLeft <= 1) return 0;
        if (scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1) return slides.length - 1;
        const box = scroller.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        let nearest = 0;
        let distance = Infinity;
        slides.forEach((slide, index) => {
            const rect = slide.getBoundingClientRect();
            const away = Math.abs(rect.left + rect.width / 2 - middle);
            if (away < distance) {
                distance = away;
                nearest = index;
            }
        });
        return nearest;
    };

    const onScroll = (event: UIEvent<HTMLDivElement>) => {
        const scroller = event.currentTarget;
        if (frame.current) return;
        frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            const resting = restingIndex(scroller);
            if (target.current !== null) {
                if (resting === target.current) target.current = null;
                return;
            }
            setCurrentIndex(resting);
        });
    };

    return (
        <div
            aria-label={label}
            aria-roledescription="carousel"
            data-ptrn="carousel"
            role="region"
            style={cssWithVars({
                ...style,
                '--gap': gap ? `${gap}px` : 'var(--usa-spacing-2)',
                '--item-width': widthValue,
            })}
        >
            <div data-items-container onScroll={onScroll}>
                <div
                    data-items-track
                    onKeyDownCapture={handleKeyDown(
                        {
                            ArrowLeft: setCurrent('prev'),
                            ArrowRight: setCurrent('next'),
                        },
                        {
                            preventDefault: true,
                            stopPropagation: true,
                        },
                    )}
                    ref={(node) => {
                        containerRef.current = node;
                    }}
                >
                    {items.map((child, index) => (
                        <div
                            aria-label={`Slide ${index + 1} of ${total}`}
                            aria-roledescription="slide"
                            data-active={currentIndex === index || undefined}
                            data-item-wrapper
                            key={index}
                            role="group"
                            tabIndex={currentIndex === index ? 0 : -1}
                        >
                            {child}
                        </div>
                    ))}
                </div>
            </div>
            <div data-controls>
                <Button
                    aria-label="Previous slide"
                    disabled={currentIndex === 0}
                    icon={<SvgChevronLeft aria-hidden />}
                    iconOnly
                    label="Previous"
                    onClick={setCurrent('prev')}
                    variant="tertiary"
                />
                <PageControl currentPage={currentIndex + 1} numPages={total} />
                <Button
                    aria-label="Next slide"
                    disabled={currentIndex === total - 1}
                    icon={<SvgChevronRight aria-hidden />}
                    iconOnly
                    label="Next"
                    onClick={setCurrent('next')}
                    variant="tertiary"
                />
            </div>
            <span aria-live="polite" data-sr-only>
                {`Slide ${currentIndex + 1} of ${total}`}
            </span>
        </div>
    );
}
