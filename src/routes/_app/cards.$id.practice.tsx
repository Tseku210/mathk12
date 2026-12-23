import { createFileRoute } from '@tanstack/react-router';
import { FreePractice } from '../../ui/card';
import { find } from '../../ui/find';

export const Route = createFileRoute('/_app/cards/$id/practice')({
  loader: ({ params }) => ({ name: find(params.id).name }),
  head: ({ loaderData }) => ({ meta: [{ title: `Practice: ${loaderData?.name ?? 'one rule'} · Math rules` }] }),
  component: function Practice() { const { id } = Route.useParams(); return <FreePractice key={id} card={find(id)} />; },
});
