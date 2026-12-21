import { ProseProps } from '.';
import { ComponentExample, Preset } from '-/utils/demo';

// The USWDS prose demo's mix of elements, written as a short public-service article.
export const presets: Preset<ProseProps>[] = [
    {
        label: 'Article',
        propState: {
            as: 'article',
            children: (
                <>
                    <h2>Renew your permit online</h2>
                    {/* eslint-disable ptrn-demos/no-native-controls -- Prose styles plain HTML, links included */}
                    <p>
                        Most permits can be renewed online in about ten minutes. You’ll need your permit number, which
                        is printed in the top right corner of the card, and a <a href="#payment">payment method</a>.
                    </p>
                    {/* eslint-enable ptrn-demos/no-native-controls */}
                    <h3>Before you start</h3>
                    <ul>
                        <li>Check that your mailing address is current.</li>
                        <li>
                            Have your permit number ready. It looks like <code>PR-2026-04812</code>.
                        </li>
                        <li>Allow up to 15 days for the new card to arrive.</li>
                    </ul>
                    <h3>Steps</h3>
                    <ol>
                        <li>Sign in to your account.</li>
                        <li>Choose the permit you want to renew.</li>
                        <li>Confirm your details and pay the fee.</li>
                    </ol>
                    <blockquote>
                        <p>Renewing online took me less time than finding a parking spot at the office.</p>
                        <cite>A resident, in our 2026 service survey</cite>
                    </blockquote>
                    <table>
                        <caption>Renewal fees</caption>
                        <thead>
                            <tr>
                                <th scope="col">Permit</th>
                                <th scope="col">Fee</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Residential parking</td>
                                <td>$25</td>
                            </tr>
                            <tr>
                                <td>Commercial loading</td>
                                <td>$120</td>
                            </tr>
                        </tbody>
                    </table>
                </>
            ),
        },
    },
];

export const ProseExample: ComponentExample<ProseProps> = {
    presets,
    defaultState: presets[0].propState,
    // A Utility shows its main demo only with a render (see the docs' useComponentDemo), and the visual and
    // accessibility suites test every Utility that has an example file.
    render: ({ props, Component }) => <Component {...props} />,
    containerStyle: { width: '100%', maxWidth: '720px' },
};
