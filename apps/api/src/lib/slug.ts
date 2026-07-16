import { nanoid } from 'nanoid';

export function slugify(input: string): string {
    return input
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Appends a short random suffix so slugs stay unique.
export function uniqueSlug(input: string): string {
    const base = slugify(input);
    return base ? `${base}-${nanoid(8)}` : nanoid(10);
}
