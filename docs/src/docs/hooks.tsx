import { Markup } from 'components/Markup';
import { Page } from 'components/Page';
import { Syntax } from 'components/Syntax';
import { utilitiesMeta } from 'src/meta';
import { kebabCase } from 'utils/kebabCase';

const hooks = utilitiesMeta
    .filter((utility) => utility.name.startsWith('use'))
    .map((utility) => ({
        ...utility,
        hash: kebabCase(utility.name),
    }));

export function Hooks() {
    return (
        <Page flow>
            <h1 data-page-title>Hooks</h1>
            <p>
                <code>@ptrn/react</code> comes with a few hooks to help you build your components and keep them
                consistent.
            </p>
            {hooks.map((hook, index) => (
                <section data-flow key={index}>
                    <h2>{hook.name}</h2>
                    <Markup>{hook.description}</Markup>
                    {hook.example && <Syntax code={hook.example} />}
                </section>
            ))}
        </Page>
    );
}
