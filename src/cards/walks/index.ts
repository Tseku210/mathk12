import type { Stop } from '../walk';
import { GRADE6 } from './grade6';
import { GRADE7 } from './grade7';
import { GRADE8 } from './grade8';

/** The cards that are explained with a walk. */
export const WALKS: Record<string, Stop[]> = { ...GRADE6, ...GRADE7, ...GRADE8 };
