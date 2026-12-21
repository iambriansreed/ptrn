import { TabGroup } from '@ptrn/react/TabGroup';
import { DataProps } from '@ptrn/react/types/common';
import { PrettyParser } from '@ptrn/react/utils/demo';
import { CSSProperties, ReactNode, useState } from 'react';
import ComponentLogs from 'components/ComponentLogs';
import { ErrorBoundary } from 'components/ErrorBoundary';
import { Syntax } from 'src/components/Syntax';

export function CodeExample({
    children,
    containerStyle,
    code,
    ...props
}: DataProps & {
    containerStyle?: CSSProperties;
    children: ReactNode;
    code?: {
        language?: PrettyParser | undefined;
        str: string;
    };
    style?: CSSProperties;
}) {
    const TABS = [{ label: 'Example', value: 'example' }];

    if (code) TABS.push({ label: 'Code', value: 'code' });

    const [demoTab, setDemoTab] = useState<(typeof TABS)[number]['value']>('example');

    return (
        <div data-example-code {...props}>
            <TabGroup
                label="Example navigation"
                onChange={(nextDemoTab) => setDemoTab(nextDemoTab)}
                options={TABS}
                showTrail
                style={{ width: '100%' }}
                value={demoTab}
            />
            <section data-active-tab={demoTab === 'example' || undefined} data-example>
                <ErrorBoundary>
                    <div data-example-render style={{ ...containerStyle, maxWidth: '100%' }}>
                        {children}
                    </div>
                </ErrorBoundary>
            </section>
            {code && (
                <section data-active-tab={demoTab === 'code' || undefined} data-code>
                    <Syntax code={code.str || ''} language={code.language} />
                </section>
            )}
            <ComponentLogs />
        </div>
    );
}
