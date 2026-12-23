import { notFound } from '@tanstack/react-router';
import { byId } from '../cards/deck';

/** The card in an address like /cards/pyth. */
export function find(id: string) {
  const card = Object.hasOwn(byId, id) ? byId[id] : undefined;
  if (!card) throw notFound();
  return card;
}
