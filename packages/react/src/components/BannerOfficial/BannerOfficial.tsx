import './banner-official.scss';
import { SvgAccountBalance } from '@ptrn/icons/AccountBalance';
import { SvgExpandMore } from '@ptrn/icons/ExpandMore';
import { SvgLock } from '@ptrn/icons/Lock';
import { ReactNode, useState } from 'react';
import { useId } from '-/hooks/useId';
import { ElementProps } from '-/types/common';

export type BannerOfficialDomain = 'gov' | 'mil';

export type BannerOfficialLang = 'en' | 'es';

export type BannerOfficialProps = {
    /**
     * The top-level domain of the site, which picks the wording: `gov` for civilian agencies, `mil` for the Department
     * of Defense.
     *
     * @default gov
     */
    domain?: BannerOfficialDomain;
    /**
     * The language of the banner. The text is the official wording in English or Spanish.
     *
     * @default en
     */
    lang?: BannerOfficialLang;
    /**
     * Whether the "Here's how you know" panel starts open.
     *
     * @default false
     */
    defaultOpen?: boolean;
    /** The id of the panel. If not provided one will be generated. */
    id?: string;
};

type Copy = {
    label: string;
    official: string;
    toggle: string;
    domainHeading: string;
    domainBody: ReactNode;
    httpsHeading: string;
    httpsBody: ReactNode;
};

/** The U.S. flag at the 16 by 11 size the banner uses: 13 stripes and the blue canton, no stars at this size. */
const US_FLAG = (
    <svg aria-hidden data-flag height="11" viewBox="0 0 16 11" width="16">
        <rect fill="#b22234" height="11" width="16" />
        {[1, 3, 5, 7, 9, 11].map((stripe) => (
            <rect fill="#fff" height={11 / 13} key={stripe} width="16" y={(stripe * 11) / 13} />
        ))}
        <rect fill="#3c3b6e" height={(7 * 11) / 13} width="6.4" />
    </svg>
);

const lock = (label: string) => (
    <span data-lock>
        <SvgLock aria-label={label} role="img" />
    </span>
);

/** The official wording, from the USWDS banner, for each language and domain. */
function copy(lang: BannerOfficialLang, domain: BannerOfficialDomain): Copy {
    const tld = `.${domain}`;
    if (lang === 'es') {
        return {
            label: 'Un sitio oficial del Gobierno de Estados Unidos',
            official: 'Un sitio oficial del Gobierno de Estados Unidos',
            toggle: 'Así es como usted puede verificarlo',
            domainHeading: `Los sitios web oficiales usan ${tld}`,
            domainBody:
                domain === 'mil' ? (
                    <>
                        Un sitio web <strong>{tld}</strong> pertenece a una organización oficial del Departamento de
                        Defensa de EE. UU.
                    </>
                ) : (
                    <>
                        Un sitio web <strong>{tld}</strong> pertenece a una organización oficial del Gobierno de Estados
                        Unidos.
                    </>
                ),
            httpsHeading: `Los sitios web seguros ${tld} usan HTTPS`,
            httpsBody: (
                <>
                    Un <strong>candado</strong> ({lock('Candado cerrado')}) o <strong>https://</strong> significa que
                    usted se conectó de forma segura a un sitio web {tld}. Comparta información sensible sólo en sitios
                    web oficiales y seguros.
                </>
            ),
        };
    }
    return {
        label: 'Official website of the United States government',
        official: 'An official website of the United States government',
        toggle: "Here's how you know",
        domainHeading: `Official websites use ${tld}`,
        domainBody:
            domain === 'mil' ? (
                <>
                    A <strong>{tld}</strong> website belongs to an official U.S. Department of Defense organization.
                </>
            ) : (
                <>
                    A <strong>{tld}</strong> website belongs to an official government organization in the United
                    States.
                </>
            ),
        httpsHeading: `Secure ${tld} websites use HTTPS`,
        httpsBody: (
            <>
                A <strong>lock</strong> ({lock('Locked padlock')}) or <strong>https://</strong> means you’ve safely
                connected to the {tld} website. Share sensitive information only on official, secure websites.
            </>
        ),
    };
}

/**
 * The bar at the very top of a U.S. government site that says it is official, with a "Here's how you know" panel that
 * explains the .gov or .mil domain and HTTPS. The wording is fixed by the government, so it is chosen with `domain` and
 * `lang`, not written by hand.
 *
 * @example
 *     import { BannerOfficial } from '@ptrn/react/BannerOfficial';
 *
 *     <div style={{ width: '100%' }}>
 *         <BannerOfficial domain="gov" lang="en" />
 *     </div>;
 *
 * @uswds Banner
 * @name BannerOfficial
 * @phase Stable
 */
export function BannerOfficial({
    domain = 'gov',
    lang = 'en',
    defaultOpen = false,
    id: idProp,
    ...props
}: ElementProps<BannerOfficialProps, 'section'>) {
    const id = useId(idProp);
    const [open, setOpen] = useState(defaultOpen);
    const text = copy(lang, domain);

    return (
        <section
            aria-label={text.label}
            data-domain={domain}
            data-open={open || undefined}
            data-ptrn="banner-official"
            lang={lang}
            {...props}
        >
            <div data-bar>
                {US_FLAG}
                <span data-official>{text.official}</span>
                <button
                    aria-controls={id}
                    aria-expanded={open}
                    data-toggle
                    onClick={() => setOpen((value) => !value)}
                    type="button"
                >
                    <span>{text.toggle}</span>
                    <SvgExpandMore aria-hidden />
                </button>
            </div>
            <div data-panel hidden={!open} id={id}>
                <div data-guidance>
                    <span aria-hidden data-icon>
                        <SvgAccountBalance />
                    </span>
                    <p>
                        <strong>{text.domainHeading}</strong>
                        <br />
                        {text.domainBody}
                    </p>
                </div>
                <div data-guidance>
                    <span aria-hidden data-icon>
                        <SvgLock />
                    </span>
                    <p>
                        <strong>{text.httpsHeading}</strong>
                        <br />
                        {text.httpsBody}
                    </p>
                </div>
            </div>
        </section>
    );
}
