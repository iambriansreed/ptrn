import { Tag } from '@ptrn/react/Tag/Tag';
import { COMPONENT_PHASE_COLORS as color } from '@ptrn/react/constants/phases';
import { Link } from 'react-router-dom';
import { ComponentMeta } from 'src/meta';
import { componentPath } from 'src/utils/links';
import { isReleased } from 'src/utils/phases';

export function TagComponent({
    component: { name, slug, phase },
}: {
    component: Partial<Pick<ComponentMeta, 'slug'>> & Pick<ComponentMeta, 'name' | 'phase'>;
}) {
    // An unreleased component's page is left out of the site, so a tag never links to it.
    if (!isReleased({ phase }) || !slug) return <Tag color={color[phase]} label={name} />;

    return (
        <Link
            title={name}
            to={{
                pathname: componentPath(slug),
            }}
        >
            <Tag color={color[phase]} label={name} />
        </Link>
    );
}
