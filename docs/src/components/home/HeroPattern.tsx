import { SvgAccessibilityNew } from '@ptrn/icons/AccessibilityNew';
import { SvgCalendarToday } from '@ptrn/icons/CalendarToday';
import { SvgCheckCircle } from '@ptrn/icons/CheckCircle';
import { SvgCode } from '@ptrn/icons/Code';
import { SvgFlag } from '@ptrn/icons/Flag';
import { SvgHome } from '@ptrn/icons/Home';
import { SvgLanguage } from '@ptrn/icons/Language';
import { SvgLock } from '@ptrn/icons/Lock';
import { SvgMail } from '@ptrn/icons/Mail';
import { SvgNotifications } from '@ptrn/icons/Notifications';
import { SvgPark } from '@ptrn/icons/Park';
import { SvgPublic } from '@ptrn/icons/Public';
import { SvgSettings } from '@ptrn/icons/Settings';
import { SvgShield } from '@ptrn/icons/Shield';
import { SvgStar } from '@ptrn/icons/Star';
import { SvgTranslate } from '@ptrn/icons/Translate';
import { Avatar } from '@ptrn/react/Avatar/Avatar';
import { AvatarGroup } from '@ptrn/react/AvatarGroup/AvatarGroup';
import { Badge } from '@ptrn/react/Badge/Badge';
import { BannerAlert } from '@ptrn/react/BannerAlert/BannerAlert';
import { Button } from '@ptrn/react/Button/Button';
import { Calendar } from '@ptrn/react/Calendar/Calendar';
import { Card } from '@ptrn/react/Card/Card';
import { CheckboxOption } from '@ptrn/react/CheckboxOption/CheckboxOption';
import { Chip } from '@ptrn/react/Chip/Chip';
import { Divider } from '@ptrn/react/Divider/Divider';
import { InputField } from '@ptrn/react/InputField/InputField';
import { ListItem } from '@ptrn/react/ListItem/ListItem';
import { Pagination } from '@ptrn/react/Pagination/Pagination';
import { ProgressBar } from '@ptrn/react/ProgressBar/ProgressBar';
import { ProgressCircle } from '@ptrn/react/ProgressCircle/ProgressCircle';
import { ProgressionStepper } from '@ptrn/react/ProgressionStepper/ProgressionStepper';
import { RadioGroupField } from '@ptrn/react/RadioGroupField/RadioGroupField';
import { Rating } from '@ptrn/react/Rating/Rating';
import { Search } from '@ptrn/react/Search/Search';
import { SegmentedControl } from '@ptrn/react/SegmentedControl/SegmentedControl';
import { Slider } from '@ptrn/react/Slider/Slider';
import { Switch } from '@ptrn/react/Switch/Switch';
import { Tag } from '@ptrn/react/Tag/Tag';
import { Txt } from '@ptrn/react/Txt/Txt';
import { CSSProperties, ReactNode, memo } from 'react';

/**
 * The home page backdrop: real ptrn components, printed edge to edge like wrapping paper. Nothing here is a picture, so
 * the pattern takes whatever theme the header picks. The whole wall is `inert` and hidden from assistive technology
 * (Hero.tsx), which is why every control below is fixed in place with a no-op handler.
 */

const noop = () => {};

// The date the calendar specimen opens on. A fixed date keeps screenshots and the visual baselines stable.
const CALENDAR_DATE = new Date(2026, 6, 4);

/** One printed tile of the paper. `wide` tiles are for components that need the room. */
type Specimen = { key: string; node: ReactNode; wide?: boolean };

const panel = (children: ReactNode, style?: CSSProperties) => (
    <Card
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--usa-spacing-2)', ...style }}
        variant="outlined"
    >
        {children}
    </Card>
);

const SPECIMENS: Specimen[] = [
    {
        key: 'team',
        node: panel(
            <>
                <AvatarGroup
                    items={[
                        { name: 'Maya Patel', image: '/avatar-01.png' },
                        { name: 'Marcus Bell', initials: 'MB', color: 'warning' },
                        { name: 'Sofia Martinez', image: '/avatar-03.png' },
                        { name: 'Daniel Okafor', image: '/avatar-04.png' },
                        { name: 'Aiko Tanaka', initials: 'AT', color: 'info' },
                        { name: 'Omar Haddad', initials: 'OH', color: 'error' },
                    ]}
                    max={4}
                    size="medium"
                    variant="stacked"
                />
                <Txt variant="subheader-medium">Team members</Txt>
                <Txt variant="body-small">Choose who can view and edit this project.</Txt>
                <Button label="Manage team" size="small" variant="secondary" />
            </>,
            { alignItems: 'center', textAlign: 'center' },
        ),
    },
    {
        key: 'buttons',
        node: (
            <div data-specimen-row>
                <Button label="Submit" variant="primary" />
                <Button label="Save draft" variant="secondary" />
                <Button label="Cancel" variant="tertiary" />
            </div>
        ),
    },
    {
        key: 'calendar',
        node: panel(<Calendar onChange={noop} value={CALENDAR_DATE} />),
        wide: true,
    },
    {
        key: 'settings',
        node: panel(
            <>
                <ListItem
                    label="Notifications"
                    leading={<SvgNotifications />}
                    trailing={<Switch checked name="hero-notifications" onChange={noop} value="n" />}
                />
                <ListItem
                    label="Location"
                    leading={<SvgPublic />}
                    trailing={<Switch name="hero-location" onChange={noop} value="l" />}
                />
                <ListItem
                    label="Privacy"
                    leading={<SvgLock />}
                    trailing={<Switch checked name="hero-privacy" onChange={noop} value="p" />}
                />
            </>,
            { gap: 0, padding: 'var(--usa-spacing-1)' },
        ),
    },
    {
        key: 'progress',
        node: panel(
            <>
                <ProgressBar completion={68} label="Uploading files" size="large" />
                <ProgressCircle label="Syncing" labelPosition="right" size="small" />
            </>,
        ),
    },
    {
        key: 'tags',
        node: (
            <div data-specimen-row>
                <Tag color="primary" label="Federal" variant="pill" />
                <Tag color="success" label="Approved" variant="pill" />
                <Tag color="accent-warm" label="Draft" variant="pill" />
                <Tag color="info" label="Section 508" variant="pill" />
                <Tag color="accent-cool" label="Plain language" variant="pill" />
            </div>
        ),
    },
    {
        key: 'chips',
        node: (
            <div data-specimen-row>
                <Chip label="Parks" leadingIcon={<SvgPark />} selected />
                <Chip label="Housing" leadingIcon={<SvgHome />} />
                <Chip label="Travel" leadingIcon={<SvgFlag />} />
            </div>
        ),
    },
    {
        key: 'rating',
        node: panel(
            <>
                <Txt variant="labels-base">How was your visit?</Txt>
                <Rating size="large" value={4.5} />
            </>,
        ),
    },
    {
        key: 'segmented',
        node: (
            <SegmentedControl
                label="View"
                onChange={noop}
                options={[
                    { label: 'Day', value: 'day' },
                    { label: 'Week', value: 'week' },
                    { label: 'Month', value: 'month' },
                ]}
                value="week"
                width="fill"
            />
        ),
    },
    {
        key: 'banner',
        node: <BannerAlert body="Your application was received on July 4." header="Submitted" variant="success" />,
        wide: true,
    },
    {
        key: 'stepper',
        node: panel(
            <ProgressionStepper
                completedStep={2}
                steps={[
                    { name: 'Eligibility', subtext: 'A few questions' },
                    { name: 'Documents', subtext: 'Upload your ID' },
                    { name: 'Review', subtext: 'Check and sign' },
                ]}
                variant="vertical"
            />,
        ),
    },
    {
        key: 'slider',
        node: panel(<Slider label="Volume" max={10} min={0} name="hero-volume" onChange={noop} value={6} />),
    },
    {
        key: 'pagination',
        node: <Pagination numPages={12} onChange={noop} value={4} />,
        wide: true,
    },
    {
        key: 'search',
        node: <Search name="hero-search" onChange={noop} placeholder="Search services" size="small" value="" />,
    },
    {
        key: 'profile',
        node: panel(
            <ListItem
                label="Maya Patel"
                leading={
                    <Badge count={3}>
                        <Avatar hideTooltip image="/avatar-01.png" name="Maya Patel" />
                    </Badge>
                }
                subText="maya.patel@example.com"
            />,
            { padding: 'var(--usa-spacing-1)' },
        ),
    },
    {
        key: 'contact',
        node: panel(
            <RadioGroupField
                label="Contact method"
                name="hero-contact"
                onChange={noop}
                options={[
                    { label: 'Email', value: 'email' },
                    { label: 'Phone', value: 'phone' },
                    { label: 'Mail', value: 'mail' },
                ]}
                value="email"
            />,
        ),
    },
    {
        key: 'icons',
        node: (
            <div data-specimen-icons>
                {[
                    SvgAccessibilityNew,
                    SvgShield,
                    SvgLanguage,
                    SvgMail,
                    SvgCalendarToday,
                    SvgCheckCircle,
                    SvgStar,
                    SvgTranslate,
                    SvgSettings,
                    SvgCode,
                    SvgFlag,
                    SvgPark,
                ].map((Icon, index) => (
                    <Icon key={index} />
                ))}
            </div>
        ),
    },
    {
        key: 'swatches',
        node: (
            <div data-specimen-swatches>
                {['primary', 'secondary', 'accent-cool', 'accent-warm', 'base'].map((family) => (
                    <span data-color-family={family} key={family} />
                ))}
            </div>
        ),
    },
    {
        key: 'field',
        node: panel(
            <>
                <InputField
                    label="Email address"
                    name="hero-email"
                    onChange={noop}
                    placeholder="maya.patel@example.com"
                    size="small"
                    value=""
                />
                <CheckboxOption checked label="Send me updates" name="hero-updates" onChange={noop} value="updates" />
                <Divider />
                <Button label="Continue" size="small" variant="primary" />
            </>,
        ),
    },
    {
        key: 'type',
        node: (
            <div data-specimen-type>
                <span>Aa</span>
                <small>Public Sans</small>
            </div>
        ),
    },
];

/** How many columns of paper to print, and how far apart. Enough to cover a wide screen after the plane is turned. */
const COLUMN_COUNT = 9;

/**
 * Which cards each column prints, left to right. The title sits in the middle of the sheet, so the same card on both
 * sides of it reads as a mirror image: the columns left of the middle and the columns right of it share no card, and
 * the middle column, mostly under the title, takes quiet cards from both. Within a side, a card in two neighboring
 * columns never sits at the same height, and the cards that catch the eye (icons, type, swatches, calendar, team,
 * stepper, rating) are in two columns at most, never side by side.
 */
const DEAL: string[][] = [
    ['calendar', 'team', 'buttons', 'banner', 'rating', 'field', 'search'],
    ['field', 'chips', 'icons', 'search', 'progress', 'banner', 'buttons'],
    ['banner', 'search', 'team', 'buttons', 'calendar', 'chips', 'progress'],
    ['progress', 'rating', 'field', 'chips', 'icons', 'search', 'buttons'],
    ['buttons', 'settings', 'chips', 'slider', 'search', 'tags', 'field'],
    ['swatches', 'stepper', 'tags', 'pagination', 'settings', 'slider', 'contact'],
    ['contact', 'slider', 'type', 'profile', 'tags', 'segmented', 'pagination'],
    ['pagination', 'profile', 'stepper', 'segmented', 'swatches', 'contact', 'settings'],
    ['segmented', 'settings', 'contact', 'slider', 'type', 'profile', 'tags'],
];

function columns(): Specimen[][] {
    const byKey = new Map(SPECIMENS.map((specimen) => [specimen.key, specimen]));
    return DEAL.slice(0, COLUMN_COUNT).map((keys) => keys.map((key) => byKey.get(key)!));
}

const COLUMNS = columns();

/**
 * The printed wall. Each column is a track holding its cards twice, so the idle drift (home.scss) can loop by moving
 * exactly half the track. Odd columns drift the other way, and each column also moves at its own rate as the page
 * scrolls, which is the parallax.
 */
export const HeroPattern = memo(function HeroPattern() {
    return (
        <div data-hero-plane>
            {COLUMNS.map((cards, column) => (
                <div
                    data-hero-column
                    key={column}
                    style={
                        {
                            '--column': column,
                            // Scroll parallax: how far this column travels while the hero scrolls away.
                            // A different starting height per column, so the rows never line up across the sheet.
                            '--column-offset': `${-((column * 137) % 320)}px`,
                            '--column-shift': `${(column % 3) * 90 - 140}px`,
                            // Idle drift: a different speed per column, so the paper never moves as one sheet.
                            '--column-duration': `${70 + ((column * 37) % 50)}s`,
                        } as CSSProperties
                    }
                >
                    <div data-hero-track data-reverse={column % 2 === 1 || undefined}>
                        {[0, 1].map((copy) => (
                            <div data-hero-track-copy key={copy}>
                                {cards.map((card, row) => (
                                    <div
                                        data-hero-card={card.key}
                                        data-wide={card.wide || undefined}
                                        key={`${card.key}-${row}`}
                                    >
                                        {card.node}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
});
