import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const radce = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/radce' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    perex: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    photo: z.enum(['hero', 'retro', 'books', 'empty', 'van']).default('hero'),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { radce };
