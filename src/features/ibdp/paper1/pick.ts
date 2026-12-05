/** Paper 1 studio: choosing the three tasks offered (ibdp §5: three tasks, each from a different theme). Pure. */
import type { Level, ThemeId } from '../../../domain/ibdp';
import { paper1TasksFor, type Paper1Task } from '../../../data/ibdp/paper1Tasks';

const shuffle = <T,>(items: readonly T[], rng: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Three tasks of the level from three different themes, each theme and each task chosen at random. */
export function pickThreeTasks(level: Level, rng: () => number = Math.random): Paper1Task[] {
  const bank = paper1TasksFor(level);
  const themes = [...new Set(bank.map((t) => t.themeId))] as ThemeId[];
  return shuffle(themes, rng).slice(0, 3).map((themeId) => {
    const ofTheme = bank.filter((t) => t.themeId === themeId);
    return ofTheme[Math.min(ofTheme.length - 1, Math.floor(rng() * ofTheme.length))];
  });
}

/** The task a saved draft names, if the bank still has it for this level. */
export const taskById = (level: Level, id: string): Paper1Task | undefined => paper1TasksFor(level).find((t) => t.id === id);

/** Clock face for a count of seconds: `75:00`. */
export const clockFace = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
