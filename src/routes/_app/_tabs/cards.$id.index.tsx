import { createFileRoute } from '@tanstack/react-router';
import { Nothing } from '../../../ui/app';
import { CardPage } from '../../../ui/card';
import { find } from '../../../ui/find';

export const Route = createFileRoute('/_app/_tabs/cards/$id/')({
  loader: ({ params }) => ({ name: find(params.id).name }),
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.name ?? 'Card'} · Math rules` }] }),
  notFoundComponent: Nothing,
  component: function CardRoute() { const card = find(Route.useParams().id); return <CardPage key={card.id} card={card} />; },
});
