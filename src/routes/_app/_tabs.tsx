import { Outlet, createFileRoute } from '@tanstack/react-router';
import { Pages } from '../../ui/app';

export const Route = createFileRoute('/_app/_tabs')({ component: () => <Pages><Outlet /></Pages> });
