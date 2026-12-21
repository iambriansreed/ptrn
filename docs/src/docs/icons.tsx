/* eslint-disable react/no-multi-comp */
import { SvgClose } from '@ptrn/icons/Close';
import { SvgSearch } from '@ptrn/icons/Search';
import { SvgIcon } from '@ptrn/icons/SvgIcon';
import { Button } from '@ptrn/react/Button/Button';
import { Dialog } from '@ptrn/react/Dialog';
import { Flex } from '@ptrn/react/Flex';
import { Input as Input } from '@ptrn/react/Input';
import { useUIContext } from '@ptrn/react/hooks/useUIContext';
import { cssWithVars } from '@ptrn/react/utils/cwv';
import { isDarkTheme } from '@ptrn/react/utils/uiContext';
import { Fragment, HTMLProps, ReactNode, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Page } from 'components/Page';
import { Syntax } from 'src/components/Syntax';
import { ICON_META, IconMeta, IconName, ICONS, isIconName } from 'src/utils/icons';

import 'src/docs/icons.scss';

export function Icons() {
    const [search, setSearch] = useState<string>();

    // The open icon lives in the address (?icon=Name), so the site search and shared links can open one.
    const [searchParams, setSearchParams] = useSearchParams();
    const iconParam = searchParams.get('icon');
    const selectedIcon = iconParam && isIconName(iconParam) ? iconParam : null;
    const setSelectedIcon = (name: IconName | null) =>
        setSearchParams(
            (params) => {
                const next = new URLSearchParams(params);
                if (name) next.set('icon', name);
                else next.delete('icon');
                return next;
            },
            { replace: true },
        );

    const query = search?.toLowerCase() || '';
    const filtered = ICONS.filter((icon) => !query || `${icon.name} ${icon.alias}`.toLowerCase().includes(query));

    return (
        <Page>
            <h1 data-page-title>Icons</h1>
            <p>
                The icon set is the {ICONS.length} icons of the United States Web Design System. Select an icon to see
                it at each size and color and to copy its import code.
            </p>
            <SelectedIconDialog icon={selectedIcon && ICON_META[selectedIcon]} setSelectedIcon={setSelectedIcon} />
            <div data-page-icons>
                <div data-filters>
                    <Input
                        aria-label="Search icons"
                        data-search
                        id="icon-search"
                        leading={<SvgSearch />}
                        name="icon-search"
                        onChange={setSearch}
                        placeholder="Search for an icon"
                        value={search}
                    />
                </div>
                {search && (
                    <p>
                        {filtered.length} item{filtered.length === 1 ? '' : 's'} matching &quot;{search}&quot;
                    </p>
                )}
                <div data-icons>
                    {filtered.map((icon) => (
                        <button
                            data-icon
                            data-name={icon.name}
                            key={icon.name}
                            onClick={() => setSelectedIcon(icon.name)}
                        >
                            <span data-svg>
                                <SvgIcon name={icon.name} width={48} />
                            </span>
                            <span data-title>{icon.title}</span>
                        </button>
                    ))}
                </div>
            </div>
        </Page>
    );
}

const CheckeredBackgroundContainer = ({ children, ...props }: HTMLProps<HTMLDivElement> & { children: ReactNode }) => {
    const { theme } = useUIContext();
    return (
        <div
            data-checkered
            {...props}
            style={{
                ...props.style,
                ...cssWithVars({
                    '--background1': isDarkTheme(theme) ? '#23272f' : '#fff',
                    '--background2': isDarkTheme(theme) ? '#2c2f38' : '#f3f3f3',
                }),
            }}
        >
            {children}
        </div>
    );
};

function SelectedIconDialog({
    icon,
    setSelectedIcon,
}: {
    icon: IconMeta | null | undefined;
    setSelectedIcon: (nextIcon: IconName | null) => void;
}) {
    if (!icon) return null;

    return (
        <Dialog onClose={() => setSelectedIcon(null)} open={!!icon}>
            <div data-selected-icon>
                <Flex align="end" as="header" gap="16">
                    <span data-title>{icon.title}</span>
                    <Button
                        data-dialog-close
                        icon={<SvgClose />}
                        iconOnly
                        label="Close"
                        onClick={() => setSelectedIcon(null)}
                        size="small"
                        style={{ marginLeft: 'auto' }}
                        variant="tertiary"
                    />
                </Flex>
                {[icon].map(({ name: iconName }) => (
                    <Fragment key={iconName}>
                        <Syntax
                            code={`import { Svg${iconName} } from '@ptrn/icons/${iconName}';`}
                            language="typescript"
                        />
                        <div data-preview>
                            <div data-preview-large>
                                <CheckeredBackgroundContainer>
                                    <SvgIcon name={iconName} width={120} />
                                </CheckeredBackgroundContainer>
                            </div>
                            <div data-sizes-color>
                                <div data-sizes>
                                    {[32, 48, 64].map((size) => (
                                        <CheckeredBackgroundContainer
                                            data-icon-wrapper
                                            key={`size-${size}`}
                                            style={cssWithVars({
                                                '--size': `${size}px`,
                                            })}
                                        >
                                            <SvgIcon name={iconName} width={size} />
                                        </CheckeredBackgroundContainer>
                                    ))}
                                </div>
                                <div data-colors>
                                    {['original', 'primary', 'secondary'].map((color) => {
                                        return (
                                            <Fragment key={color}>
                                                <span>{color}</span>
                                                {['background', 'foreground'].map((variant) => {
                                                    return (
                                                        <div
                                                            data-color={color}
                                                            data-color-variant
                                                            data-variant={variant}
                                                            key={color + variant}
                                                            style={{
                                                                backgroundColor:
                                                                    variant === 'background'
                                                                        ? 'var(--background)'
                                                                        : 'var(--foreground)',
                                                                color:
                                                                    variant === 'background'
                                                                        ? 'var(--foreground)'
                                                                        : 'var(--background)',
                                                            }}
                                                        >
                                                            <SvgIcon name={iconName} />
                                                        </div>
                                                    );
                                                })}
                                            </Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </Fragment>
                ))}
                <div data-search-terms>
                    <span>Search terms: </span>
                    {icon.alias || 'None'}
                </div>
            </div>
        </Dialog>
    );
}
