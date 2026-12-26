// Draws the pictures of the cooking lessons into assets/lessons and lists them in
// constants/lesson-pictures.ts. The pictures are in scripts/lesson-art/scenes.mjs.
//   node scripts/build-lesson-art.mjs
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { scenes } from './lesson-art/scenes.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const folder = `${root}assets/lessons`;
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });

writeFileSync(
  `${folder}/LICENSE.txt`,
  'Drawn for this app. The food in the pictures is from assets/foods, see the license there.\n',
);

let list = '';
for (const [lesson, pictures] of Object.entries(scenes)) {
  list += `'${lesson}': [\n`;
  pictures.forEach(([shows, drawing], index) => {
    const file = `${lesson}-${index + 1}.svg`;
    writeFileSync(
      `${folder}/${file}`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">${drawing}</svg>\n`,
    );
    list += `{ image: require('@/assets/lessons/${file}') as number, shows: ${JSON.stringify(shows)} },\n`;
  });
  list += '],\n';
}
const path = `${root}constants/lesson-pictures.ts`;
const code = `/** Written by scripts/build-lesson-art.mjs. Change the pictures in scripts/lesson-art/scenes.mjs. */
export type StepPicture = { image: number; /** For people who can't see it. */ shows: string };

/** By the lesson's id, one for each step. */
export const lessonPictures: Readonly<Record<string, readonly StepPicture[]>> = {\n${list}};\n`;
writeFileSync(path, await format(code, { ...(await resolveConfig(path)), filepath: path }));
