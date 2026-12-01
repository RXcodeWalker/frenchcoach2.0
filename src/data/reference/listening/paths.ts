export const LISTENING_HUB_PATH = '/listening';

export function listeningPath(slug: string): string {
  return `${LISTENING_HUB_PATH}/${slug}`;
}
