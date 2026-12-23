// The problems of every grade, by card. The first one of a card is the plain question that its explanation leads to.
import type { Make } from '../types';
import { GRADE10 } from './grade10';
import { GRADE11 } from './grade11';
import { GRADE12 } from './grade12';
import { GRADE3 } from './grade3';
import { GRADE45 } from './grade45';
import { GRADE6 } from './grade6';
import { GRADE7 } from './grade7';
import { GRADE8 } from './grade8';
import { GRADE9 } from './grade9';
import { GRADEK2 } from './gradek2';

export const PROBLEMS: Record<string, Make[]> = { ...GRADEK2, ...GRADE3, ...GRADE45, ...GRADE6, ...GRADE7, ...GRADE8, ...GRADE9, ...GRADE10, ...GRADE11, ...GRADE12 };
