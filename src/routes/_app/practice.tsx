import { createFileRoute } from '@tanstack/react-router';
import { Practice } from '../../ui/practice';

export const Route = createFileRoute('/_app/practice')({ head: () => ({ meta: [{ title: 'Practice · Math rules' }] }), component: Practice });
