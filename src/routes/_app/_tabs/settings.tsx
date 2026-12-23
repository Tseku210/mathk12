import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '../../../ui/settings';

export const Route = createFileRoute('/_app/_tabs/settings')({ head: () => ({ meta: [{ title: 'Settings · Math rules' }] }), component: SettingsPage });
