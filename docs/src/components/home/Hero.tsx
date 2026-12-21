import { Button } from '@ptrn/react/Button/Button';
import { CSSProperties, Fragment, RefObject, useEffect, useRef, useState } from 'react';
import { HeroPattern } from './HeroPattern';
import { InstallCommand } from 'src/components/InstallCommand';

const MOTION_KEY = 'ptrn-home-motion';

/** The title, a word at a time, so each word can rise in on its own beat (home.scss). The text reads as one line. */
const TITLE: { word: string; accent?: boolean }[] = [
    { word: 'The' },
    { word: 'Foundation', accent: true },
    { word: 'for' },
    { word: 'your' },
    { word: 'next' },
    { word: 'Project' },
];

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Follows the pointer over the hero. The pattern leans a few degrees toward it and a spotlight lifts the veil where it
 * points. Writes CSS custom properties once per frame, eased toward the pointer, so the page never re-renders for it.
 * Does nothing for touch, for reduced motion, or while the visitor has paused the motion.
 */
function usePointerLean(hero: RefObject<HTMLElement | null>, enabled: boolean) {
    useEffect(() => {
        const element = hero.current;
        if (!element || !enabled || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;

        const target = { x: 0.5, y: 0.5, spot: 0 };
        const current = { ...target };
        let frame = 0;

        const tick = () => {
            frame = 0;
            current.x += (target.x - current.x) * 0.08;
            current.y += (target.y - current.y) * 0.08;
            current.spot += (target.spot - current.spot) * 0.1;
            element.style.setProperty('--lean-x', (current.x - 0.5).toFixed(4));
            element.style.setProperty('--lean-y', (current.y - 0.5).toFixed(4));
            element.style.setProperty('--spot-x', `${(current.x * 100).toFixed(2)}%`);
            element.style.setProperty('--spot-y', `${(current.y * 100).toFixed(2)}%`);
            element.style.setProperty('--spot', current.spot.toFixed(3));
            const settled =
                Math.abs(target.x - current.x) < 0.0005 &&
                Math.abs(target.y - current.y) < 0.0005 &&
                Math.abs(target.spot - current.spot) < 0.002;
            if (!settled) frame = requestAnimationFrame(tick);
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(tick);
        };

        const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            const box = element.getBoundingClientRect();
            target.x = (event.clientX - box.left) / box.width;
            target.y = (event.clientY - box.top) / box.height;
            target.spot = 1;
            schedule();
        };
        const leave = () => {
            target.x = 0.5;
            target.y = 0.5;
            target.spot = 0;
            schedule();
        };

        element.addEventListener('pointermove', move);
        element.addEventListener('pointerleave', leave);
        return () => {
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', leave);
            cancelAnimationFrame(frame);
            leave();
            for (const name of ['--lean-x', '--lean-y', '--spot-x', '--spot-y', '--spot']) {
                element.style.removeProperty(name);
            }
        };
    }, [hero, enabled]);
}

/** Marks the hero while it is off screen, so the drifting paper stops spending frames nobody sees. */
function useOffscreen(hero: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const element = hero.current;
        if (!element || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(([entry]) => {
            element.toggleAttribute('data-offscreen', !entry.isIntersecting);
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [hero]);
}

/** The home page opening: the title and install box over a wall of live components. */
export function Hero() {
    const hero = useRef<HTMLElement>(null);
    const backdrop = useRef<HTMLDivElement>(null);

    // React 18 has no `inert` prop. Inert keeps every control in the pattern out of the tab order and away from clicks.
    useEffect(() => {
        backdrop.current?.setAttribute('inert', '');
    }, []);
    // The drift loops forever, so WCAG 2.2.2 asks for a way to stop it. The choice is remembered for the next visit.
    const [paused, setPaused] = useState(() => {
        try {
            return localStorage.getItem(MOTION_KEY) === 'paused';
        } catch {
            return false;
        }
    });

    usePointerLean(hero, !paused);
    useOffscreen(hero);

    const toggleMotion = () => {
        setPaused((was) => {
            try {
                if (was) localStorage.removeItem(MOTION_KEY);
                else localStorage.setItem(MOTION_KEY, 'paused');
            } catch {
                // Private windows can refuse storage; the toggle still works for this visit.
            }
            return !was;
        });
    };

    return (
        <section aria-labelledby="hero-title" data-hero data-motion={paused ? 'paused' : 'running'} ref={hero}>
            {/* Decoration only: hidden from screen readers and out of the tab order, every control in it included. */}
            <div aria-hidden="true" data-hero-backdrop ref={backdrop}>
                <div data-hero-stage>
                    <HeroPattern />
                </div>
                <div data-hero-veil />
            </div>

            <div data-hero-copy>
                <p data-hero-eyebrow>Built on the U.S. Web Design System</p>
                <h1 data-hero-title id="hero-title">
                    {TITLE.map(({ word, accent }, index) => (
                        <Fragment key={word}>
                            {/* The spaces sit between the words: one at the end of an inline-block would be dropped. */}
                            {index > 0 && ' '}
                            <span data-hero-word={accent ? 'accent' : ''} style={{ '--word': index } as CSSProperties}>
                                {word}
                                {accent && (
                                    <svg
                                        aria-hidden="true"
                                        data-hero-underline
                                        preserveAspectRatio="none"
                                        viewBox="0 0 300 12"
                                    >
                                        <path d="M4 8 C 70 2, 140 2, 190 6 S 270 11, 296 4" pathLength={1} />
                                    </svg>
                                )}
                            </span>
                        </Fragment>
                    ))}
                </h1>
                <p data-hero-lede>
                    Accessible components, design tokens and icons from the <strong>U.S. Web Design System</strong>,
                    ready to install, with light and dark themes.
                </p>
                <InstallCommand />
                <div data-hero-actions>
                    <Button as="a" href="/get-started" label="Get started" variant="primary" />
                    <Button as="a" href="/components" label="Browse components" variant="secondary" />
                </div>
            </div>

            <button data-hero-motion onClick={toggleMotion} type="button">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                    {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
                </svg>
                {paused ? 'Play background' : 'Pause background'}
            </button>

            <a data-hero-scroll data-no-link href="#part-01">
                <span>What is behind the text</span>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 16.5 5 9.5l1.4-1.4 5.6 5.6 5.6-5.6L19 9.5z" />
                </svg>
            </a>
        </section>
    );
}
