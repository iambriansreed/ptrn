/* eslint-disable react/no-multi-comp */
import './flag.scss';
import { forwardRef, ForwardRefExoticComponent, RefAttributes } from 'react';
import { CODES } from './codes';
import { ElementProps } from '-/types/common';
import { cssWithVars } from '-/utils/cwv';

export type FlagCode = (typeof CODES)[number];

export type FlagProps = {
    /**
     * The flag to show: a two-letter country code, like `us`, or one of the sprite's extra flags, like
     * `_European_Union`.
     */
    code: FlagCode;
    /**
     * The width and height of the flag in pixels. The sprite is drawn at 32 pixels, so a larger flag is scaled up and
     * loses sharpness.
     *
     * @default 32
     */
    size?: number;
};

type FlagByCodeComponent = ForwardRefExoticComponent<
    ElementProps<Omit<FlagProps, 'code'>, 'span'> & RefAttributes<HTMLSpanElement>
>;

/**
 * Names that the code cannot give: an abbreviation read better in full, the sprite's misspelled code, the one retired
 * country code Intl no longer names, and the regions whose Intl name differs between JavaScript engines (Node says
 * "Hong Kong SAR China" where Chrome says "Hong Kong"), so a page rendered on a server names them as the browser does.
 */
const NAMES: Partial<Record<FlagCode, string>> = {
    hk: 'Hong Kong',
    mo: 'Macao',
    ps: 'Palestine',
    _CIS: 'Commonwealth of Independent States',
    // cspell:disable-next-line -- the sprite's spelling, kept as the code so it still matches the sprite
    _Olimpic_Movement: 'Olympic Movement',
    // cspell:disable-next-line -- a place name
    nq: 'Dronning Maud Land',
};

let regionNames: Intl.DisplayNames | undefined;

/**
 * The flag's accessible name, in English: the country for a two-letter code (`us` is "United States"), and the code's
 * words for one of the sprite's extra flags (`_European_Union` is "European Union"). It used to be the bare code, which
 * a screen reader read out as letters.
 */
function flagName(code: FlagCode): string {
    const name = NAMES[code];
    if (name) return name;
    if (code.startsWith('_')) return code.slice(1).replace(/_/g, ' ');
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code.toUpperCase()) ?? code;
}

const flagsByCode = Object.fromEntries(
    CODES.map((code) => {
        const FlagByCode = forwardRef<HTMLSpanElement, ElementProps<Omit<FlagProps, 'code'>, 'span'>>(
            function FlagByCode(props, ref) {
                return <Flag {...props} code={code} ref={ref} />;
            },
        );

        FlagByCode.displayName = `Flag.${code}`;

        return [code, FlagByCode];
    }),
) as Record<FlagCode, FlagByCodeComponent>;

/**
 * Country flags by two-letter country code. A flag is a span that forwards its ref and accepts any span attribute.
 *
 * It is an image named by the country in English. Pass aria-label to name it in another language, and aria-hidden when
 * the country's name is already written beside it, so it is not read twice.
 *
 * @example
 *     import { Flag } from '@ptrn/react/Flag';
 *     import { Flex } from '@ptrn/react/Flex';
 *
 *     <Flex align="center" gap="12">
 *         <Flag code="us" />
 *         <Flag code="gb" size={16} />
 *     </Flex>;
 *
 * @name Flag
 * @phase Utility
 * @ptrnOnly
 */
export const Flag = Object.assign(
    forwardRef<HTMLSpanElement, ElementProps<FlagProps, 'span'>>(function Flag({ code, size, style, ...props }, ref) {
        return (
            <span
                aria-label={flagName(code)}
                role="img"
                {...props}
                data-flag={code}
                data-ptrn="flag"
                ref={ref}
                style={cssWithVars({ ...style, '--flag-size': size })}
            />
        );
    }),
    flagsByCode,
);
