import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { Broken, NotFound } from './ui/app';

export const getRouter = () => createRouter({ routeTree, scrollRestoration: true, defaultPreload: 'intent', defaultNotFoundComponent: NotFound, defaultErrorComponent: Broken });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
