// One picture for every step of every lesson: what it shows, in words, and the drawing. The number and the
// order have to match the steps in constants/lessons.ts, which __tests__/lessons.test.ts checks.
import { scenes as first } from './scenes-1.mjs';
import { scenes as second } from './scenes-2.mjs';

export const scenes = { ...first, ...second };
