import { TabGroup } from '@ptrn/react/TabGroup';
import { Framework, FRAMEWORKS } from 'src/utils/useFramework';

/** The React / Web Component switch at the top of a component page. */
export function FrameworkTabs({
    framework,
    hasWebComponent,
    onChange,
    reactOnly = false,
}: {
    framework: Framework;
    hasWebComponent: boolean;
    onChange: (framework: Framework) => void;
    /**
     * A Utility: React plumbing (a provider, a portal, a layout helper, a base the components build on), which has no
     * Web Component by design rather than one still to come.
     */
    reactOnly?: boolean;
}) {
    return (
        <div data-framework-tabs>
            <TabGroup
                label="Framework"
                onChange={(next) => onChange(next as Framework)}
                options={FRAMEWORKS.map(({ value, label }) => ({
                    value,
                    label,
                    disabled: value === 'web-component' && !hasWebComponent,
                }))}
                showTrail
                value={framework}
            />
            {!hasWebComponent && (
                <small data-muted>
                    {reactOnly
                        ? 'React only: a utility the React components use'
                        : 'Web Component version not available yet'}
                </small>
            )}
        </div>
    );
}
