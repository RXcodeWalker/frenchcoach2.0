import { describe, expect, it } from 'vitest';
import * as copy from '../thenNowCopy';

describe('then-and-now copy', () => {
  it('writes days and gaps for a person', () => {
    expect(copy.takeDayLabel('2026-11-29', '2026-11-29')).toBe('Today');
    expect(copy.takeDayLabel('2026-09-14', '2026-11-29')).toBe('14 September');
    expect(copy.takeDayLabel('2025-12-01', '2026-11-29')).toBe('1 December 2025');
    expect(copy.playLabel('2026-11-29', '2026-11-29')).toBe('You, today');
    expect(copy.playLabel('2026-09-14', '2026-11-29')).toBe('You, 14 September');
    expect(copy.gapLabel('2026-11-28', '2026-11-29')).toBe('1 day apart');
    expect(copy.gapLabel('2026-11-15', '2026-11-29')).toBe('2 weeks apart');
    expect(copy.gapLabel('2026-09-14', '2026-11-29')).toBe('3 months apart');
  });

  it('the home card says what there is to hear, never what changed', () => {
    expect(copy.homeCardNote(0, 0)).toBe('Your own recordings, side by side');
    expect(copy.homeCardNote(0, 2)).toMatch(/another day/);
    expect(copy.homeCardNote(1, 1)).toBe('One sentence to hear then and now');
    expect(copy.homeCardNote(3, 3)).toBe('3 sentences to hear then and now');
  });

  it('says it is on this device only, in the notes the learner reads', () => {
    expect(copy.DEVICE_NOTE).toMatch(/this device only/);
    expect(copy.DEVICE_NOTE).toMatch(/not backed up/);
    expect(copy.EVICTED_NOTE).toMatch(/no longer on this device/);
  });

  it('no string judges the learner (ADR 0005, ADR 0010): no mark, score, better/worse, progress or count', () => {
    const strings = Object.values(copy).filter((v) => typeof v === 'string') as string[];
    const samples = [
      copy.homeCardNote(0, 0), copy.homeCardNote(2, 2), copy.homeCardNote(0, 1),
      copy.WAITING_FOR_SECOND('20 November'),
      copy.gapLabel('2026-09-14', '2026-11-29'),
    ];
    for (const text of [...strings, ...samples]) {
      expect(text).not.toMatch(/better|worse|improv|progress|score|\bmark|grade|\bclear\b|correct|wrong|great|well done|%/i);
    }
  });
});
