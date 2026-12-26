import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lab = z.object({
  name: z.string(),
  minutes: z.number(),
  need: z.string(),
  goal: z.string(),
  /** Turn this on when the lab works. Until then its pages say it isn't ready. */
  ready: z.boolean().default(false),
  /** What the reader has to do, in a sentence or two. */
  task: z.string(),
  /** What the page says once they've passed. */
  passed: z.string(),
  hints: z.array(z.string()).default([]),
  /** A lab that runs a server gets three steps: start it, watch the check fail, make it pass. */
  server: z
    .object({
      command: z.string(),
      file: z.string(),
      things: z.string(),
      honest: z.number(),
      forged: z.number(),
    })
    .optional(),
  /** A lab that works on a file gets one page, with either a number to type in or some checks to run. */
  file: z
    .object({
      download: z.string(),
      size: z.string(),
      number: z.string().optional(),
      checks: z.array(z.object({ name: z.string(), command: z.string() })).default([]),
    })
    .optional(),
});

const units = defineCollection({
  loader: file('../content/units.yaml'),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    /** One line on what the unit is about. */
    line: z.string().optional(),
    /** What else is coming in this unit after launch. */
    more: z.string().optional(),
    /** A unit with no chapters shows up under "Coming after launch". */
    chapters: z.array(z.object({ id: z.string(), name: z.string(), minutes: z.number(), lab })).default([]),
    /** The capstone has no number. */
    capstone: z.boolean().default(false),
  }),
});

/** No answers in here. The repo is public, so marking happens on the server. */
const question = z.object({
  ask: z.string(),
  options: z.array(z.string()).min(2),
});

const steps = defineCollection({
  // content/<unit>/<chapter>/1.mdx, 2.mdx and so on. Each file is one page.
  loader: glob({ pattern: '*/*/*.mdx', base: '../content' }),
  schema: z.object({
    title: z.string(),
    question: question.optional(),
    /** Shows a line saying the words are stand-ins. Delete it once they're yours. */
    draft: z.boolean().default(false),
  }),
});

const quiz = defineCollection({
  loader: file('../content/quiz.yaml'),
  schema: z.object({ questions: z.array(question).length(2) }),
});

export const collections = { units, steps, quiz };
