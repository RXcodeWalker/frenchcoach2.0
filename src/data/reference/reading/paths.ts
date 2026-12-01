export const READING_HUB_PATH = '/reading';

export function readingPath(slug: string): string {
  return `${READING_HUB_PATH}/${slug}`;
}
