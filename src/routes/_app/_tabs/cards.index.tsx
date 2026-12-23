import { createFileRoute } from '@tanstack/react-router';
import { Library, readFilter } from '../../../ui/library';

export const Route = createFileRoute('/_app/_tabs/cards/')({
  validateSearch: readFilter,
  head: () => ({ meta: [{ title: 'Cards · Math rules' }] }),
  component: function Cards() {
    const navigate = Route.useNavigate();
    return <Library filter={Route.useSearch()} onFilter={search => void navigate({ search, replace: true, resetScroll: false })} />;
  },
});
