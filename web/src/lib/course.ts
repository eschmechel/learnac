// Reads content/ once and hands the pages units, chapters and addresses.
import { getCollection, type CollectionEntry } from 'astro:content';

type UnitData = CollectionEntry<'units'>['data'];
type ChapterData = UnitData['chapters'][number];

export interface Chapter extends ChapterData {
  unit: string;
  unitName: string;
  steps: CollectionEntry<'steps'>[];
}

export interface Unit extends Omit<UnitData, 'chapters'> {
  id: string;
  chapters: Chapter[];
}

const allSteps = await getCollection('steps');
const stepNumber = (id: string) => Number(id.split('/').at(-1));

const all: Unit[] = (await getCollection('units'))
  .sort((a, b) => a.data.order - b.data.order)
  .map(({ id, data }) => ({
    ...data,
    id,
    chapters: data.chapters.map((chapter) => {
      const steps = allSteps
        .filter((step) => step.id.startsWith(`${id}/${chapter.id}/`))
        .sort((a, b) => stepNumber(a.id) - stepNumber(b.id));
      if (!steps.length) throw new Error(`content/${id}/${chapter.id}/ has no 1.mdx, but units.yaml lists that chapter.`);
      return { ...chapter, unit: id, unitName: data.name, steps };
    }),
  }));

/** Units people can start. */
export const units = all.filter((unit) => unit.chapters.length);
/** Units that are only a name so far. */
export const later = all.filter((unit) => !unit.chapters.length);
/** Every chapter in the order people do them. */
export const chapters = units.flatMap((unit) => unit.chapters);

export const nextChapter = (chapter: Chapter): Chapter | undefined => chapters[chapters.indexOf(chapter) + 1];

export const lessonHref = (chapter: Chapter, step = 1) =>
  `/lessons/${chapter.unit}/${chapter.id}/${step > 1 ? `${step}/` : ''}`;
export const labHref = (chapter: Chapter, step = 1) => `/labs/${chapter.id}/${step > 1 ? `${step}/` : ''}`;
export const labSteps = (chapter: Chapter) => (chapter.lab.server ? 3 : 1);
