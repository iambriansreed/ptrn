import { ProcessListProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

// The presets follow the USWDS process list demos: the default list with text and a nested list, headings with no
// text, and custom sizing.
export const presets: Preset<ProcessListProps>[] = [
    {
        label: 'Default',
        propState: {
            size: 'default',
            headingLevel: 3,
            items: [
                {
                    heading: 'Check that you qualify',
                    content: (
                        <>
                            <p>You can apply if you live in the state and your household income is under the limit.</p>
                            <ul>
                                <li>Your income is what you earned last year, before taxes.</li>
                                <li>Count everyone who lives with you and shares meals.</li>
                            </ul>
                        </>
                    ),
                },
                {
                    heading: 'Gather your documents',
                    content: (
                        <p>
                            Have a photo ID, proof of where you live, and your most recent pay stubs or tax return ready
                            before you start. You can upload photos of them.
                        </p>
                    ),
                },
                {
                    heading: 'Apply online',
                    content: (
                        <p>
                            The application takes about 30 minutes. You can save it and come back later. We will email
                            you when we have made a decision.
                        </p>
                    ),
                },
            ],
        },
    },
    {
        label: 'No text',
        propState: {
            size: 'large',
            headingLevel: 'p',
            items: [
                { heading: 'Check that you qualify.' },
                { heading: 'Gather your documents.' },
                { heading: 'Apply online.' },
            ],
        },
    },
    {
        label: 'Custom sizing',
        propState: {
            size: 'large',
            headingLevel: 3,
            items: [
                {
                    heading: 'Check that you qualify.',
                    content: <p>Most households under the income limit can apply.</p>,
                },
                {
                    heading: 'Gather your documents.',
                    content: <p>A photo ID, proof of address and your latest pay stubs.</p>,
                },
                {
                    heading: 'Apply online.',
                    content: <p>It takes about 30 minutes, and you can save it and come back later.</p>,
                },
            ],
        },
    },
];

export const ProcessListExample: ComponentExample<ProcessListProps> = {
    containerStyle: { width: '100%', alignItems: 'stretch' },
    defaultState: presets[0].propState,
    presets,
    variants: false,
};
