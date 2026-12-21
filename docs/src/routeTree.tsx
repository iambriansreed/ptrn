import { Root } from 'components/Root';
import { routes } from 'src/routes';

/** The docs router's tree, shared by the browser entry (main.tsx) and the prerender (entry-server.tsx). */
export const routeTree = [{ Component: Root, children: routes }];
