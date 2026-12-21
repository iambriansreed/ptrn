import { componentsMeta, utilitiesMeta, typesMeta } from 'src/meta';
import { kebabCase } from 'src/utils/kebabCase';

/** A component's docs page. Component pages live under /components so their names never collide with other pages. */
export const componentPath = (slug: string) => `/components/${slug}`;

export const LINKS: Record<string, string> = {
    ...Object.fromEntries(componentsMeta.map((m) => [m.name, componentPath(m.slug)])),
    ...Object.fromEntries(
        utilitiesMeta.filter((u) => u.name.startsWith('use')).map((m) => [m.name, `/hooks/#${kebabCase(m.name)}`]),
    ),
    'aria-label': 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label',
    'aria-errormessage':
        'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-errormessage',
    ref: 'https://react.dev/learn/referencing-values-with-refs#refs-and-the-dom',
    'input control name': 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#name',
    ...Object.fromEntries(typesMeta.map((m) => [m.name, `#${kebabCase(m.name)}`])),
    'React.ReactNode': 'https://react.dev/learn/typescript#typing-children',
};
