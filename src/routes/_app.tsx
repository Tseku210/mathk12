import { Outlet, createFileRoute } from '@tanstack/react-router';
import { App, Loading } from '../ui/app';

export const Route = createFileRoute('/_app')({
  // Progress and random problems exist only in the browser.
  ssr: false,
  component: () => <App><Outlet /></App>,
  pendingComponent: Loading,
  pendingMinMs: 0,
});
