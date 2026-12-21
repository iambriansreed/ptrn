import { SvgContentCopy } from '@ptrn/icons/ContentCopy';
import { Button } from '@ptrn/react/Button/Button';
import { SegmentedControl } from '@ptrn/react/SegmentedControl/SegmentedControl';
import { useTimeout } from '@ptrn/react/hooks/useTimeout';
import { useState } from 'react';

// The Web Components read the design tokens from @ptrn/styles, so it is installed with them (packages/web/README.md).
const COMMANDS = {
    react: 'npm install @ptrn/react @ptrn/styles @ptrn/icons',
    web: 'npm install @ptrn/web @ptrn/styles',
};

type Target = keyof typeof COMMANDS;

/** The home page install box: pick React or Web Components, then copy the npm command for it. */
export function InstallCommand() {
    const [target, setTarget] = useState<Target>('react');
    const [copied, setCopied] = useState(false);
    const copiedTimeout = useTimeout();
    const command = COMMANDS[target];

    return (
        <div data-install>
            <SegmentedControl
                label="Install for"
                onChange={(value) => {
                    setTarget(value as Target);
                    setCopied(false);
                }}
                options={[
                    { label: 'React', value: 'react' },
                    { label: 'Web Components', value: 'web' },
                ]}
                size="small"
                value={target}
            />
            <div data-install-command>
                <code>{command}</code>
                <Button
                    icon={<SvgContentCopy />}
                    label={copied ? 'Copied' : 'Copy'}
                    onClick={() => {
                        if (!navigator?.clipboard?.writeText) return;
                        navigator.clipboard.writeText(command);
                        setCopied(true);
                        copiedTimeout.set(() => setCopied(false), 2000);
                    }}
                    size="small"
                    variant="tertiary"
                />
            </div>
        </div>
    );
}
