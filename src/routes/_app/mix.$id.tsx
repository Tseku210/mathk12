import { createFileRoute, notFound } from '@tanstack/react-router';
import { ALIKE } from '../../cards/alike';
import { MixPractice } from '../../ui/mix';

/** The group in an address like /mix/areas. */
function find(id: string) {
  const group = ALIKE.find(group => group.id === id);
  if (!group) throw notFound();
  return group;
}

export const Route = createFileRoute('/_app/mix/$id')({
  loader: ({ params }) => ({ name: find(params.id).name }),
  head: ({ loaderData }) => ({ meta: [{ title: `Mix: ${loaderData?.name ?? 'rules'} · Math rules` }] }),
  component: function Mix() { const { id } = Route.useParams(); return <MixPractice key={id} group={find(id)} />; },
});
