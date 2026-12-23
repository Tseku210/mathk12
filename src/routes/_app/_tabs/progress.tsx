import { createFileRoute } from '@tanstack/react-router';
import { ProgressPage } from '../../../ui/progress';

export const Route = createFileRoute('/_app/_tabs/progress')({ head: () => ({ meta: [{ title: 'Progress · Math rules' }] }), component: ProgressPage });
