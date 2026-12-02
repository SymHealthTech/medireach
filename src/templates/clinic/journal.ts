import { slugify } from "@/lib/slug";
import type { PublicImage } from "@/templates/types";

/**
 * Treatment journal helpers shared by the specialty clinic designs (Radiance,
 * Velvet): a clinic's treatment photos with a name and a few paragraphs
 * (lib/procedures.ts), read as articles.
 */
export interface Article {
  name: string;
  description: string;
  photo: PublicImage;
}

/** The description's paragraphs (blank lines or single line breaks). */
export const paragraphs = (t: string) =>
  t
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Reading time in minutes (160 words a minute, at least 1). */
export const minutes = (t: string) => Math.max(1, Math.ceil(t.split(/\s+/).length / 160));

/** In-page address of an article (#t-chemical-peels), so a treatment can be shared. */
export const articleId = (a: Article, i: number) => `t-${slugify(a.name) || i + 1}`;
