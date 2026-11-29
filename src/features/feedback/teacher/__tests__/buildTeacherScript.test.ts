import { describe, it, expect } from 'vitest';
import { claimMentionsMarkOrBand } from '../../../../domain/examFeedback/shared/markClaimFilter';
import type { FeedbackV2 } from '../../../../types';
import type { FeedbackPointGroup } from '../../components/FeedbackPointList';
import { addressName, teacherInitials, TEACHER_NAME } from '../persona';
import {
  TEACHER_FRAMING,
  buildCoachTeacherScript,
  buildTeacherScript,
  recurringFixQuote,
  type RecurringMistake,
  type TeacherLine,
} from '../buildTeacherScript';

const TRANSCRIPT = "Hier j'ai allé au cinéma avec mon amie parce que c'est drôle.";

function fb(over: Partial<FeedbackV2> = {}): FeedbackV2 {
  return {
    scores: { overall: 6, communication: 6, language: 6, fluency: 6 },
    grammar: { critical: [], polish: [] },
    vocabulary: [], style: [], fillers: [], wordCount: 20, cefrLevel: 'A2',
    pronunciation: { score: null, issues: [] },
    ...over,
  } as FeedbackV2;
}

const strengths: FeedbackPointGroup = {
  heading: 'What you did well',
  tone: 'good',
  points: [{ kind: 'claim', claim: 'You gave a reason.', quote: "parce que c'est drôle" }],
};
const fixGroup = (n: number, heading = 'Fix these first'): FeedbackPointGroup => ({
  heading,
  tone: 'bad',
  points: Array.from({ length: n }, (_, i) => ({ kind: 'fix' as const, quote: `q${i}`, correction: `c${i}` })),
});
const empty = (heading: string, tone: 'good' | 'bad'): FeedbackPointGroup => ({ heading, tone, points: [] });

const talk = (lines: TeacherLine[]) => lines.filter((l): l is Extract<TeacherLine, { kind: 'talk' }> => l.kind === 'talk');
const ids = (lines: TeacherLine[]) => lines.map((l) => l.id);

describe('buildTeacherScript — order', () => {
  it('answer → opening → strengths → connective → fixes → also worth fixing → say it better → go further → memory', () => {
    const lines = buildTeacherScript({
      register: 'coach',
      transcript: TRANSCRIPT,
      groups: [strengths, fixGroup(2), fixGroup(1, 'Also worth fixing')],
      hasSayItBetter: true,
      hasGoFurther: true,
      recurring: { label: 'Être vs Avoir', times: 3, quote: "j'ai allé" },
    });
    expect(ids(lines)).toEqual([
      'learner',
      'opening',
      'points:What you did well',
      'connective',
      'points:Fix these first',
      'points:Also worth fixing',
      'section:say-it-better',
      'section:go-further',
      'memory',
    ]);
    expect(lines[0]).toEqual({ id: 'learner', kind: 'learner', text: TRANSCRIPT });
  });

  it('leaves out an empty group, a missing block and an empty answer', () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: '  ', groups: [strengths, empty('Fix these first', 'bad'), empty('Also worth fixing', 'bad')] });
    expect(ids(lines)).toEqual(['opening', 'points:What you did well', 'connective']);
  });
});

describe('buildTeacherScript — opening', () => {
  it("uses the model's opening line, verbatim, when it survived the filters", () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, opening: ' You explained « parce que c’est drôle » well. ', groups: [strengths, fixGroup(1)] });
    expect(talk(lines)[0]).toEqual({ id: 'opening', kind: 'talk', role: 'opening', text: 'You explained « parce que c’est drôle » well.' });
  });

  it('falls back to a template that uses the name', () => {
    const named = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, name: 'Marie', groups: [fixGroup(1)] });
    expect(talk(named)[0].text).toBe("Let's go through your answer, Marie.");
    const anonymous = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [fixGroup(1)] });
    expect(talk(anonymous)[0].text).toBe("Let's go through your answer.");
  });

  it('treats a blank opening as missing', () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, opening: '   ', groups: [fixGroup(1)] });
    expect(talk(lines)[0].text).toBe("Let's go through your answer.");
  });
});

describe('buildTeacherScript — the name is said once', () => {
  const count = (lines: TeacherLine[], name: string) => talk(lines).filter((l) => l.text.includes(name)).length;

  it('in the template opening when that is used', () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, name: 'Marie', groups: [strengths, fixGroup(2)] });
    expect(count(lines, 'Marie')).toBe(1);
    expect(talk(lines).find((l) => l.role === 'connective')!.text).not.toContain('Marie');
  });

  it('in the connective when the opening is the model’s own', () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, name: 'Marie', opening: 'Nice « parce que c’est drôle ».', groups: [strengths, fixGroup(2)] });
    expect(count(lines, 'Marie')).toBe(1);
    expect(talk(lines).find((l) => l.role === 'connective')!.text).toBe("Let's fix the two that matter most first, Marie.");
  });

  it('never with a recurring line either, and never in either register twice', () => {
    for (const register of ['coach', 'examiner'] as const) {
      const lines = buildTeacherScript({
        register, transcript: TRANSCRIPT, name: 'Marie', opening: 'Une phrase « parce que c’est drôle ».',
        groups: [strengths, fixGroup(2)], recurring: { label: 'Être vs Avoir', times: null, quote: "j'ai allé" },
      });
      expect(count(lines, 'Marie')).toBeLessThanOrEqual(1);
    }
  });

  it('is left unsaid when the handle does not read as a name', () => {
    for (const handle of ['marie@example.com', '<b>x</b>', '', '   ', null, undefined, 'a'.repeat(40)]) {
      expect(addressName(handle)).toBeNull();
      const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, name: handle, groups: [fixGroup(1)] });
      expect(talk(lines)[0].text).toBe("Let's go through your answer.");
    }
    expect(addressName('  Marie   Claire ')).toBe('Marie Claire');
    expect(addressName("Jean-Luc_92")).toBe('Jean-Luc_92');
  });
});

describe('buildTeacherScript — connective by count', () => {
  const connective = (n: number, register: 'coach' | 'examiner' = 'coach', groups?: FeedbackPointGroup[]) =>
    talk(buildTeacherScript({ register, transcript: TRANSCRIPT, groups: groups ?? [strengths, ...(n ? [fixGroup(n)] : [])] })).find((l) => l.role === 'connective')!.text;

  it('none → no mistake found; one → one thing; more → the two that matter most first', () => {
    expect(connective(0)).toBe("I couldn't find a mistake in your French.");
    expect(connective(1)).toBe("There's one thing to fix.");
    expect(connective(2)).toBe("Let's fix the two that matter most first.");
    expect(connective(5)).toBe("Let's fix the two that matter most first.");
  });

  it('counts fixes across every group', () => {
    expect(connective(0, 'coach', [strengths, fixGroup(1), fixGroup(1, 'Also worth fixing')])).toBe("Let's fix the two that matter most first.");
  });

  it('the examiner register is formal', () => {
    expect(connective(0, 'examiner')).toBe('I did not find an error in your French.');
    expect(connective(1, 'examiner')).toBe('There is one point to correct.');
    expect(connective(3, 'examiner')).toBe('Let us correct the two most important points first.');
  });

  it('sits before the first fix group, and straight after the strengths when there are no fixes', () => {
    const withFixes = ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths, fixGroup(1)] }));
    expect(withFixes.indexOf('connective')).toBe(withFixes.indexOf('points:Fix these first') - 1);
    const noStrengthsNoFixes = ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [empty('a', 'good'), empty('b', 'bad')] }));
    expect(noStrengthsNoFixes).toEqual(['learner', 'opening', 'connective']);
  });

  it('never praises: it states a count, nothing more', () => {
    for (const register of ['coach', 'examiner'] as const) {
      for (const n of [0, 1, 4]) expect(connective(n, register), `${register}/${n}`).not.toMatch(/\b(great|good|well|excellent|perfect|impressive|nice|wonderful)\b/i);
    }
  });
});

describe('buildTeacherScript — examiner groups keep their own order', () => {
  const worked: FeedbackPointGroup = { heading: 'What worked', tone: 'good', points: [{ kind: 'claim', claim: 'A clear reason.', quote: 'parce que' }] };
  const next: FeedbackPointGroup = { heading: 'Your next step', tone: 'good', points: [{ kind: 'claim', claim: 'Add a past tense.', quote: 'je joue' }] };

  it('puts the connective before the mistakes and the next step last', () => {
    const lines = buildTeacherScript({ register: 'examiner', transcript: TRANSCRIPT, groups: [worked, { ...fixGroup(1), heading: 'Mistakes to fix' }, next] });
    expect(ids(lines)).toEqual(['learner', 'opening', 'points:What worked', 'connective', 'points:Mistakes to fix', 'points:Your next step']);
  });

  it('with no mistakes, the connective still comes before the next step', () => {
    const lines = buildTeacherScript({ register: 'examiner', transcript: TRANSCRIPT, groups: [worked, { ...fixGroup(0), heading: 'Mistakes to fix' }, next] });
    expect(ids(lines)).toEqual(['learner', 'opening', 'points:What worked', 'connective', 'points:Your next step']);
  });

  it('uses the formal opening', () => {
    expect(talk(buildTeacherScript({ register: 'examiner', transcript: TRANSCRIPT, groups: [worked] }))[0].text).toBe('Let us go through your answer.');
  });
});

describe('buildTeacherScript — Predict calibration lines', () => {
  const calibration = [
    { id: 'reason' as const, prompt: 'Did you give a reason?', answer: 'no' as const, verdict: 'wrong' as const, text: "You did better than you thought, here it is: « parce que c'est drôle ».", quote: "parce que c'est drôle" },
    { id: 'mistakes' as const, prompt: 'Did you make any mistakes?', answer: 'yes' as const, verdict: 'right' as const, text: "Good ear: there's one thing to fix, starting with « mon mère »." },
  ];

  it('sit between the opening and what went well, one talk line each', () => {
    const lines = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths, fixGroup(1)], calibration });
    expect(ids(lines)).toEqual([
      'learner', 'opening', 'calibration:intro', 'calibration:reason', 'calibration:mistakes', 'points:What you did well', 'connective', 'points:Fix these first',
    ]);
    expect(talk(lines).find((l) => l.role === 'calibrationIntro')?.text).toBe(TEACHER_FRAMING.coach.calibrationIntro);
    expect(talk(lines).filter((l) => l.role === 'calibration').map((l) => l.text)).toEqual(calibration.map((c) => c.text));
  });

  it('add nothing when no check earned a line', () => {
    const none = ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths], calibration: [] }));
    const absent = ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths] }));
    expect(none).toEqual(absent);
  });
});

describe('buildTeacherScript — the memory line', () => {
  const recurring: RecurringMistake = { label: 'Être vs Avoir', times: 3, quote: "j'ai allé" };
  const memory = (r: RecurringMistake | null | undefined, register: 'coach' | 'examiner' = 'coach') =>
    talk(buildTeacherScript({ register, transcript: TRANSCRIPT, groups: [fixGroup(1)], recurring: r })).find((l) => l.role === 'memory');

  it('appears only for a repeated mistake, quoting this answer', () => {
    expect(memory(null)).toBeUndefined();
    expect(memory(undefined)).toBeUndefined();
    expect(memory({ ...recurring, quote: '  ' })).toBeUndefined();
    expect(memory(recurring)!.text).toBe("« j'ai allé » is a slip I've seen before: Être vs Avoir has come up 3 times this week. Let's lock it in.");
  });

  it('does not claim a count it does not have', () => {
    expect(memory({ ...recurring, times: null })!.text).toContain('has come up more than once this week');
  });

  it('is formal for the examiner', () => {
    expect(memory(recurring, 'examiner')!.text).toBe("« j'ai allé » — this Être vs Avoir point has recurred 3 times in your recent answers. Please pay particular attention to it.");
  });
});

describe('recurringFixQuote / buildCoachTeacherScript', () => {
  const grammar = {
    critical: [{ theme: 'AUXILIARY_VERB', severity: 'major', msg: 'm', diagnostic: 'Aller takes être.', correction: 'je suis allé', quote: "j'ai allé" }],
    polish: [],
  } as unknown as FeedbackV2['grammar'];

  it('finds this answer’s fix for the problem’s skill, through the raw grammar theme', () => {
    expect(recurringFixQuote(fb({ grammar }), 'etre_avoir')).toBe("j'ai allé");
    expect(recurringFixQuote(fb({ grammar }), 'negation')).toBeNull();
  });

  it('still finds it when an issue covers the quote under a human label', () => {
    const issues = [{ id: 'a', category: 'grammar', severity: 'major', quote: "j'ai allé", diagnostic: 'd', correction: 'je suis allé', marksImpact: 3, themeLabel: 'Auxiliary verb' }] as FeedbackV2['issues'];
    expect(recurringFixQuote(fb({ issues, grammar }), 'etre_avoir')).toBe("j'ai allé");
    expect(recurringFixQuote(fb({ issues }), 'etre_avoir')).toBe("j'ai allé");
  });

  it('builds the coach script from filtered feedback, with the memory line only when a fix matches', () => {
    const feedback = fb({
      grammar,
      encouragement: 'You gave a clear reason with « parce que c’est drôle ».',
      best_moment: 'Good « parce que c’est drôle ».',
      improved_answer: "Hier je suis allé au cinéma.",
      expansion_ideas: ['Say who you went with.'],
    });
    const lines = buildCoachTeacherScript(feedback, { transcript: TRANSCRIPT, name: 'Marie', recurring: { nodeId: 'etre_avoir', label: 'Être vs Avoir', times: 3 } });
    // Go further (vocabulary, ideas) lives in the Full report only since 2026-11-13.
    expect(ids(lines)).toEqual([
      'learner', 'opening', 'highlights', 'points:What you did well', 'connective', 'points:Fix these first',
      'section:say-it-better', 'memory',
    ]);
    expect(ids(buildCoachTeacherScript(feedback, { transcript: TRANSCRIPT, goFurther: true }))).toContain('section:go-further');
    expect(talk(lines)[0].text).toBe('You gave a clear reason with « parce que c’est drôle ».');
    const unrelated = buildCoachTeacherScript(feedback, { transcript: TRANSCRIPT, recurring: { nodeId: 'negation', label: 'Negation', times: 3 } });
    expect(ids(unrelated)).not.toContain('memory');
  });
});

describe('buildCoachTeacherScript — what this answer does, quoted', () => {
  it('says it right after the opening, leaving out what a Predict verdict already covers', () => {
    const transcript = "Hier j'ai mangé une pizza parce que c'est délicieux.";
    const feedback = fb({ grammar: { critical: [], polish: [] } as never });
    const plain = talk(buildCoachTeacherScript(feedback, { transcript }));
    expect(plain.find((l) => l.role === 'highlights')?.text).toBe(
      "In this answer you gave a reason (« parce que c'est délicieux ») and talked about the past (« j'ai mangé »).",
    );
    const calibration = [{ id: 'reason' as const, prompt: 'Did you give a reason?', answer: 'yes' as const, verdict: 'right' as const, text: 'x', quote: 'parce que' }];
    const withVerdict = talk(buildCoachTeacherScript(feedback, { transcript, calibration }));
    expect(withVerdict.find((l) => l.role === 'highlights')?.text).toBe("In this answer you talked about the past (« j'ai mangé »).");
  });

  it('says nothing when no marker finds anything', () => {
    const lines = buildCoachTeacherScript(fb({ grammar: { critical: [], polish: [] } as never }), { transcript: 'Je suis grand.' });
    expect(ids(lines)).not.toContain('highlights');
  });
});

describe('framing never reads as a mark, band or grade (ADR 0005)', () => {
  it('holds for every static string, both registers, and every built talk line', () => {
    const recurring: RecurringMistake = { label: 'Être vs Avoir', times: 3, quote: "j'ai allé" };
    for (const register of ['coach', 'examiner'] as const) {
      const f = TEACHER_FRAMING[register];
      const strings = [f.opening(null), f.opening('Marie'), f.noFix(null), f.oneFix('Marie'), f.manyFix(null), f.memory(recurring), f.memory({ ...recurring, times: null }), f.sayItBetter, f.goFurther, f.calibrationIntro,
        f.highlights([{ id: 'reason', phrase: 'gave a reason', quote: "parce que c'est drôle" }, { id: 'tense', phrase: 'talked about the past', quote: "j'ai mangé" }])];
      for (const s of strings) expect(claimMentionsMarkOrBand(s), s).toBe(false);
      const lines = buildTeacherScript({ register, transcript: TRANSCRIPT, name: 'Marie', groups: [strengths, fixGroup(3)], recurring });
      for (const line of talk(lines)) expect(claimMentionsMarkOrBand(line.text), line.text).toBe(false);
    }
  });
});

describe('persona', () => {
  it('has initials for the avatar chip', () => {
    expect(TEACHER_NAME).toBe('Madame Laurent');
    expect(teacherInitials()).toBe('ML');
    expect(teacherInitials('Élodie')).toBe('É');
    expect(teacherInitials('')).toBe('');
  });
});

describe('buildTeacherScript — Second take (Batch 6c)', () => {
  const base = { register: 'coach' as const, transcript: TRANSCRIPT };

  it('invites a second take after the last line, only when there is at least one fix', () => {
    const withFix = buildTeacherScript({ ...base, groups: [strengths, fixGroup(1)], secondTake: true, recurring: { label: 'Être vs Avoir', times: 3, quote: 'q0' } });
    expect(ids(withFix).slice(-3)).toEqual(['memory', 'secondTake', 'section:second-take']);
    expect(talk(withFix).find((l) => l.role === 'secondTake')?.text).toBe('Now say it again, and use the fixes.');

    const noFix = buildTeacherScript({ ...base, groups: [strengths], secondTake: true });
    expect(ids(noFix)).not.toContain('secondTake');
    expect(ids(noFix)).not.toContain('section:second-take');
  });

  it('is off unless asked for', () => {
    expect(ids(buildTeacherScript({ ...base, groups: [strengths, fixGroup(2)] }))).not.toContain('secondTake');
  });

  it('has its own formal wording for the examiner, and neither register speaks a mark', () => {
    const lines = buildTeacherScript({ register: 'examiner', transcript: TRANSCRIPT, groups: [fixGroup(1)], secondTake: true });
    expect(talk(lines).find((l) => l.role === 'secondTake')?.text).toBe('Now answer once more, applying the corrections.');
    expect(claimMentionsMarkOrBand(TEACHER_FRAMING.coach.secondTake)).toBe(false);
    expect(claimMentionsMarkOrBand(TEACHER_FRAMING.examiner.secondTake)).toBe(false);
  });
});

describe('buildTeacherScript — the examiner’s next question (Batch 6c)', () => {
  const base = { transcript: TRANSCRIPT, groups: [strengths, fixGroup(1)], secondTake: true };

  it('comes last, framed as exam training, with the question as one quote', () => {
    const lines = buildTeacherScript({ register: 'coach', ...base, nextQuestion: 'Avec qui ?' });
    expect(ids(lines).slice(-3)).toEqual(['secondTake', 'section:second-take', 'nextQuestion']);
    expect(talk(lines).find((l) => l.role === 'nextQuestion')?.text).toBe(
      "If an examiner heard that, they'd ask: « Avec qui ? » Tap Next question to answer it.",
    );
  });

  it('is formal for the examiner register', () => {
    const lines = buildTeacherScript({ register: 'examiner', ...base, nextQuestion: 'Avec qui ?' });
    expect(talk(lines).find((l) => l.role === 'nextQuestion')?.text).toBe('An examiner would ask you next: « Avec qui ? » Continue to answer it.');
  });

  it('is absent unless Learn says the follow-up will really be asked', () => {
    for (const nextQuestion of [undefined, null, '', '   ']) {
      expect(ids(buildTeacherScript({ register: 'coach', ...base, nextQuestion }))).not.toContain('nextQuestion');
    }
  });

  it('never speaks a mark or band', () => {
    expect(claimMentionsMarkOrBand(TEACHER_FRAMING.coach.nextQuestion('Avec qui ?'))).toBe(false);
    expect(claimMentionsMarkOrBand(TEACHER_FRAMING.examiner.nextQuestion('Avec qui ?'))).toBe(false);
  });
});

describe('buildTeacherScript — firsts (Batch 6c)', () => {
  it('says each proven first as its own honest line, right after the opening, in the register’s voice', () => {
    const coach = buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths], firsts: ['past', 'two-reasons'] });
    expect(ids(coach).slice(0, 4)).toEqual(['learner', 'opening', 'first:past', 'first:two-reasons']);
    expect(talk(coach).filter((l) => l.role === 'first').map((l) => l.text)).toEqual([
      'First time you talked about the past.',
      'First time you gave two reasons.',
    ]);
    const examiner = buildTeacherScript({ register: 'examiner', transcript: TRANSCRIPT, groups: [strengths], firsts: ['long-answer'] });
    expect(talk(examiner).find((l) => l.role === 'first')?.text).toBe('This is your first answer of more than 40 words.');
  });

  it('says nothing about firsts unless Learn proved one', () => {
    expect(ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths] })).some((i) => i.startsWith('first:'))).toBe(false);
    expect(ids(buildTeacherScript({ register: 'coach', transcript: TRANSCRIPT, groups: [strengths], firsts: [] })).some((i) => i.startsWith('first:'))).toBe(false);
  });
});

describe('buildTeacherScript — self-corrections (owner report 2026-10-31)', () => {
  const fixed = { quote: 'dans ton école', correction: 'dans mon école', repair: 'dans mon école' };

  it('credits a slip the learner fixed, before the fixes, and never as a mark', () => {
    for (const register of ['coach', 'examiner'] as const) {
      const lines = buildTeacherScript({ register, transcript: TRANSCRIPT, groups: [strengths, fixGroup(1)], selfCorrections: [fixed] });
      const at = lines.findIndex((l) => l.id === 'selfCorrection:0');
      expect(at).toBeGreaterThan(0);
      expect(at).toBeLessThan(lines.findIndex((l) => l.id === 'connective'));
      const line = lines[at] as Extract<TeacherLine, { kind: 'talk' }>;
      expect(line.text).toContain('« dans ton école »');
      expect(line.text).toContain('« dans mon école »');
      expect(claimMentionsMarkOrBand(line.text), line.text).toBe(false);
    }
  });

  it('reads them from the filtered feedback', () => {
    const lines = buildCoachTeacherScript({ grammar: { critical: [], polish: [] }, selfCorrections: [fixed] } as unknown as FeedbackV2, {
      transcript: TRANSCRIPT,
    });
    expect(lines.some((l) => l.id === 'selfCorrection:0')).toBe(true);
  });
});
