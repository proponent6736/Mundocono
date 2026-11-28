import type { Question } from '../../types/game';
import { unidad01 } from './unidad01';
import { unidad02 } from './unidad02';
import { unidad03 } from './unidad03';
import { unidad04 } from './unidad04';
import { unidad05 } from './unidad05';
import { unidad06 } from './unidad06';
import { unidad07 } from './unidad07';
import { unidad08 } from './unidad08';
import { unidad09 } from './unidad09';
import { unidad10 } from './unidad10';
import { unidad11 } from './unidad11';

export const QUESTIONS_BY_UNIT: Record<number, Question[]> = {
  1: unidad01,
  2: unidad02,
  3: unidad03,
  4: unidad04,
  5: unidad05,
  6: unidad06,
  7: unidad07,
  8: unidad08,
  9: unidad09,
  10: unidad10,
  11: unidad11,
};

export const ALL_QUESTIONS: Question[] = Object.values(QUESTIONS_BY_UNIT).flat();
