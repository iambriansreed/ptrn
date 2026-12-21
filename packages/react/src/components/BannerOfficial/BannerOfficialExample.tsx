import { BannerOfficialProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

export const presets: Preset<BannerOfficialProps>[] = [
    { label: '.gov, open', propState: { domain: 'gov', lang: 'en', defaultOpen: true } },
    { label: '.mil', propState: { domain: 'mil', lang: 'en', defaultOpen: true } },
    { label: 'Spanish', propState: { domain: 'gov', lang: 'es', defaultOpen: true } },
];

export const BannerOfficialExample: ComponentExample<BannerOfficialProps> = {
    containerStyle: { width: '100%', padding: 0, alignItems: 'stretch' },
    defaultState: { domain: 'gov', lang: 'en' },
    presets,
    // defaultOpen is read once, so a new key remounts the banner when a preset changes it.
    render: ({ props, Component }) => (
        <Component key={`${props.domain}-${props.lang}-${props.defaultOpen}`} {...props} />
    ),
    variants: false,
};
