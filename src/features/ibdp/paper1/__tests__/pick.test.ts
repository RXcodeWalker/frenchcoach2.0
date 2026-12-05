import { describe, expect, it } from 'vitest';
import { paper1TasksFor } from '../../../../data/ibdp/paper1Tasks';
import { clockFace, pickThreeTasks, taskById } from '../pick';

describe('pickThreeTasks', () => {
  it('returns three tasks of the level from three different themes, whatever the dice say', () => {
    for (const level of ['SL', 'HL'] as const) {
      for (let i = 0; i < 200; i++) {
        const tasks = pickThreeTasks(level);
        expect(tasks).toHaveLength(3);
        expect(new Set(tasks.map((t) => t.themeId)).size).toBe(3);
        for (const t of tasks) expect(t.level).toBe(level);
      }
    }
  });

  it('is deterministic for a fixed random source and can reach every task of a theme', () => {
    const rng = () => 0;
    expect(pickThreeTasks('SL', rng)).toEqual(pickThreeTasks('SL', rng));
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) pickThreeTasks('SL').forEach((t) => seen.add(t.id));
    expect(seen.size).toBe(paper1TasksFor('SL').length);
  });

  it('finds a task by id for its own level only', () => {
    const t = paper1TasksFor('SL')[0];
    expect(taskById('SL', t.id)).toBe(t);
    expect(taskById('HL', t.id)).toBeUndefined();
  });

  it('writes the clock as minutes and seconds', () => {
    expect([clockFace(4500), clockFace(5400), clockFace(59), clockFace(-3)]).toEqual(['75:00', '90:00', '0:59', '0:00']);
  });
});
