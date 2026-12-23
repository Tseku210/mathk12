import { createFileRoute } from '@tanstack/react-router';
import { TodayPage } from '../../../ui/today';

export const Route = createFileRoute('/_app/_tabs/')({ component: TodayPage });
