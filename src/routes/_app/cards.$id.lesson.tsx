import { createFileRoute } from '@tanstack/react-router';
import { find } from '../../ui/find';
import { Explain } from '../../ui/practice';

export const Route = createFileRoute('/_app/cards/$id/lesson')({
  loader: ({ params }) => ({ name: find(params.id).name }),
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.name ?? 'Lesson'} · Math rules` }] }),
  component: function Lesson() {
    const params = Route.useParams(), navigate = Route.useNavigate();
    return <Explain key={params.id} card={find(params.id)} exit={{ to: '/cards/$id', params }} done="Try one" onDone={() => void navigate({ to: '/cards/$id/practice', params, replace: true })} />;
  },
});
