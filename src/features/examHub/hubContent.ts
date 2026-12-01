/**
 * The Exam Hub's content (`/exam/hub`): the whole Cambridge IGCSE French 0520
 * exam at a glance — the syllabus, the day, the rules and a checklist.
 *
 * Sources, cited on every item as `Syl` / `TN` + page:
 *  - **Syl 2025–2027** — Cambridge IGCSE French 0520 syllabus for 2025, 2026 and
 *    2027 (version 2, May 2023). Page numbers are the booklet's printed pages.
 *  - **Syl 2028–2030** — the syllabus for first examination in 2028.
 *  - **TN** — the Paper 3 Teacher/Examiner Notes, cited by page only, with the
 *    same page numbers `docs/systems/exam-conduct-0520.md` uses. No script
 *    wording, role play or topic from the notes is reproduced here (they are
 *    confidential — exam-conduct "Sources").
 *
 * Paper 3's own numbers (40 marks, 5 × 2, 15 + 15) are imported from the
 * scorer's rubric (`src/domain/igcse/rubric.ts`), never retyped, so this page
 * cannot drift from what the app marks. The other three papers are not scored
 * by this app; their numbers are typed here from the syllabus overview and
 * `hubContent.test.ts` checks that each paper's tasks add up to its marks.
 *
 * Two syllabus cycles differ in ways a learner feels: from 2028 candidates may
 * make notes in the preparation time, Paper 2 and Paper 4 are marked out of 40,
 * and Paper 2 is all multiple choice. The learner's exam year picks the cycle.
 */
import { ROLE_PLAY, COMMUNICATION, QUALITY_OF_LANGUAGE, TOTAL_MARKS } from '../../domain/igcse/rubric';
import { SUB_TOPICS_BY_AREA, type SubTopic, type TopicArea } from '../../data/exam/bank/types';
import { PHASE_FOCUS, PHASE_STARTS_DAYS_BEFORE } from '../../services/coach/coachBrain';

export { TOTAL_MARKS };

// ── Syllabus cycle ──────────────────────────────────────────────────────────

export type SyllabusCycle = '2025-2027' | '2028-2030';

export const SYLLABUS_CYCLES: readonly { id: SyllabusCycle; label: string; years: string }[] = [
  { id: '2025-2027', label: '2025–2027', years: 'exams in 2025, 2026 and 2027' },
  { id: '2028-2030', label: '2028–2030', years: 'exams in 2028, 2029 and 2030' },
];

/** The syllabus a given exam year is set on. No date (or an earlier year) shows the current cycle. */
export function cycleForYear(year: number | null): SyllabusCycle {
  return year !== null && year >= 2028 ? '2028-2030' : '2025-2027';
}

/** The calendar year of a local `YYYY-MM-DD` exam day; null when it is not one. */
export function yearOfDay(day: string | null | undefined): number | null {
  const m = /^(\d{4})-\d{2}-\d{2}$/.exec(day ?? '');
  return m ? Number(m[1]) : null;
}

/** An exam day after 2030 is past what Cambridge has published: the hub shows 2028–2030 and says so. */
export function isBeyondPublishedCycles(year: number | null): boolean {
  return year !== null && year > 2030;
}

/** The notes rule that changed between the two cycles (Syl 2025–2027 p.19; Syl 2028–2030 p.19). */
export function notesAllowedInPreparation(cycle: SyllabusCycle): boolean {
  return cycle === '2028-2030';
}

// ── The four papers (Syl p.9, p.15–24) ─────────────────────────────────────

export type PaperId = 'p1' | 'p2' | 'p3' | 'p4';

export interface PaperTask {
  label: string;
  detail: string;
  marks: number;
}

export interface PaperInfo {
  id: PaperId;
  number: 1 | 2 | 3 | 4;
  name: string;
  /** The skill, as a verb for the learner. */
  skill: string;
  length: string;
  marks: number;
  /** Share of the whole qualification, % (Syl p.9). */
  weight: number;
  assessed: string;
  format: string;
  tasks: readonly PaperTask[];
  /** Extra things worth knowing about the paper. */
  notes: readonly string[];
  /** Printed page of the paper's own section. */
  page: number;
}

const PAPER_WEIGHT = 25;

function paper1(): PaperInfo {
  return {
    id: 'p1',
    number: 1,
    name: 'Listening',
    skill: 'Understand recorded French',
    length: 'About 50 minutes, including 6 minutes’ transfer time',
    marks: 40,
    weight: PAPER_WEIGHT,
    assessed: 'Externally assessed',
    format: '37 multiple-choice and matching questions',
    tasks: [
      { label: 'Questions 1–8', detail: 'Short texts: announcements, phone messages, news items or dialogues. Four options each.', marks: 8 },
      { label: 'Questions 9–14', detail: 'A monologue or dialogue with factual information. Four options each.', marks: 6 },
      { label: 'Questions 15–19', detail: 'An informal conversation: match names, places, items or activities to statements.', marks: 5 },
      { label: 'Questions 20–28', detail: 'A dialogue (or two shorter ones on a common theme). Three options each.', marks: 9 },
      { label: 'Questions 29–34', detail: 'A conversation, discussion or interview. Four options each.', marks: 6 },
      { label: 'Questions 35–37', detail: 'A dialogue with five options in each question: choose the two that are true.', marks: 6 },
    ],
    notes: [
      'You hear each recording twice.',
      'At the end you copy your answers onto a separate answer sheet. That is the 6 minutes of transfer time.',
    ],
    page: 15,
  };
}

function paper2(cycle: SyllabusCycle): PaperInfo {
  if (cycle === '2028-2030') {
    return {
      id: 'p2',
      number: 2,
      name: 'Reading',
      skill: 'Understand written French',
      length: '1 hour',
      marks: 40,
      weight: PAPER_WEIGHT,
      assessed: 'Externally assessed',
      format: 'Six groups of multiple-choice and matching questions',
      tasks: [
        { label: 'Group 1', detail: 'Match short statements to the correct pictures.', marks: 5 },
        { label: 'Group 2', detail: 'Match notices or signs from public places to an explanation.', marks: 5 },
        { label: 'Group 3', detail: 'A short email, message or letter. Four options per question.', marks: 7 },
        { label: 'Group 4', detail: 'A short text with gaps: choose the missing word from four options.', marks: 8 },
        { label: 'Group 5', detail: 'Four texts and eight statements: match each statement to its text.', marks: 8 },
        { label: 'Group 6', detail: 'A longer article. Four options per question.', marks: 7 },
      ],
      notes: ['From 2028 every question is multiple choice or matching: there are no short written answers.'],
      page: 17,
    };
  }
  return {
    id: 'p2',
    number: 2,
    name: 'Reading',
    skill: 'Understand written French',
    length: '1 hour',
    marks: 45,
    weight: PAPER_WEIGHT,
    assessed: 'Externally assessed',
    format: 'Six groups of multiple-choice, matching and short-answer questions',
    tasks: [
      { label: 'Group 1', detail: 'Match short statements to the correct pictures.', marks: 5 },
      { label: 'Group 2', detail: 'Match notices or signs from public places to an explanation.', marks: 5 },
      { label: 'Group 3', detail: 'A short email, message, postcard or letter. Three options per question.', marks: 7 },
      { label: 'Group 4', detail: 'A longer email, message, letter or blog: short answers written in French.', marks: 12 },
      { label: 'Group 5', detail: 'Match descriptions of people’s needs and interests to places, events or services.', marks: 5 },
      { label: 'Group 6', detail: 'A longer article: short answers written in French.', marks: 11 },
    ],
    notes: ['Groups 4 and 6 ask for short answers in French. Everything else is multiple choice or matching.'],
    page: 17,
  };
}

function paper3(): PaperInfo {
  return {
    id: 'p3',
    number: 3,
    name: 'Speaking',
    skill: 'Speak French',
    length: 'About 10 minutes, plus 10 minutes’ preparation',
    marks: TOTAL_MARKS,
    weight: PAPER_WEIGHT,
    assessed: 'Internally assessed and externally moderated',
    format: 'One role play and conversations on two topics',
    tasks: [
      {
        label: ROLE_PLAY.name,
        detail: `${ROLE_PLAY.tasks} transactional questions, up to ${ROLE_PLAY.marksPerResponse} marks each. About 2 minutes.`,
        marks: ROLE_PLAY.maxMarks,
      },
      {
        label: COMMUNICATION.name,
        detail: 'Marked once across both topic conversations: how well you respond, stay relevant and develop ideas. 4 minutes per conversation.',
        marks: COMMUNICATION.maxMarks,
      },
      {
        label: QUALITY_OF_LANGUAGE.name,
        detail: 'Marked once across both topic conversations: structures, vocabulary, pronunciation and fluency.',
        marks: QUALITY_OF_LANGUAGE.maxMarks,
      },
    ],
    notes: [
      'Your teacher conducts and marks the test using Cambridge’s scripts and criteria. Cambridge then moderates the marks.',
      'The test is recorded, and a sample of recordings goes to Cambridge.',
    ],
    page: 19,
  };
}

function paper4(cycle: SyllabusCycle): PaperInfo {
  const from2028 = cycle === '2028-2030';
  return {
    id: 'p4',
    number: 4,
    name: 'Writing',
    skill: 'Write French',
    length: '1 hour',
    marks: from2028 ? 40 : 45,
    weight: PAPER_WEIGHT,
    assessed: 'Externally assessed',
    format: 'A form, a directed writing task and an extended writing task',
    tasks: [
      { label: 'Question 1', detail: 'Fill in a form with single words or short phrases.', marks: 5 },
      { label: 'Question 2', detail: 'Directed writing on a familiar, everyday topic: about 80–90 words.', marks: from2028 ? 10 : 12 },
      {
        label: 'Question 3',
        detail: 'Choose an email or letter, or an article or blog: about 130–140 words.',
        marks: from2028 ? 25 : 28,
      },
    ],
    notes: ['Every answer is written in French.'],
    page: 24,
  };
}

export function papersFor(cycle: SyllabusCycle): readonly PaperInfo[] {
  return [paper1(), paper2(cycle), paper3(), paper4(cycle)];
}

/** What applies to all four papers (Syl p.9, p.15, p.51–52). */
export const QUALIFICATION_FACTS: readonly string[] = [
  'Every candidate takes all four papers. Each is worth 25% of the qualification.',
  'Grades run from A* (highest) to G. Cambridge sets the grade boundaries for each series, so there is no fixed “marks to grade” table.',
  'Dictionaries are not allowed in any paper.',
  'The exam is offered in the June and November series, and in March for schools in India.',
  'The course is designed around 130 guided learning hours. That is a guide, not a rule.',
];

// ── Topics (Syl p.14) ───────────────────────────────────────────────────────

/** The area names, in the syllabus's own words. */
export const AREA_NAMES: Record<TopicArea, string> = {
  A: 'Everyday activities',
  B: 'Personal and social life',
  C: 'The world around us',
  D: 'The world of work',
  E: 'The international world',
};

/** What each sub-topic covers, as the syllabus's own "e.g." text (Syl p.14). Examples, never a closed list. */
const SUB_TOPIC_EXAMPLES: Record<SubTopic, string> = {
  'Time expressions': 'telling the time, days, days of the week, months, seasons',
  'Food and drink': 'meals, fruit and vegetables, meat, fish and seafood, snacks, drinks, cutlery and utensils',
  'The human body and health': 'parts of the body, health and illness',
  'Travel and transport': '',
  'Self, family and friends': '',
  'In the home': 'rooms, living room, kitchen, bedroom, bathroom, furniture and furnishings, garden, household appliances',
  Colours: '',
  'Clothes and accessories': '',
  'Leisure time': 'things to do, hobbies, sport',
  'People and places': 'continents, countries and nationalities, compass points',
  'The natural world, the environment, the climate and the weather': '',
  'Communications and technology': 'the digital world, documents and texts',
  'The built environment': 'buildings and services, urban areas, shopping',
  Measurements: 'size, shape',
  Materials: '',
  Education: 'learning institutions, education and training, the classroom, learning tools, subjects, studying',
  Work: 'jobs and careers, the workplace',
  'Countries, nationalities and languages': '',
  'Culture, customs, faiths and celebrations': '',
};

/** The two sub-topic examples that read differently in the 2028–2030 syllabus. */
const SUB_TOPIC_EXAMPLES_2028: Partial<Record<SubTopic, string>> = {
  'Time expressions': 'telling the time, days, months, seasons',
  'Leisure time': 'things to do, hobbies, sport, holidays',
};

export interface TopicAreaInfo {
  area: TopicArea;
  name: string;
  /** Which topic conversation this area can be used for (TN p.3: 1 = A or B, 2 = C, D or E). */
  conversation: 1 | 2;
  subTopics: readonly { name: string; examples: string }[];
}

export function topicAreasFor(cycle: SyllabusCycle): readonly TopicAreaInfo[] {
  return (Object.keys(SUB_TOPICS_BY_AREA) as TopicArea[]).map((area) => ({
    area,
    name: AREA_NAMES[area],
    conversation: area === 'A' || area === 'B' ? 1 : 2,
    subTopics: (SUB_TOPICS_BY_AREA[area] as readonly SubTopic[]).map((name) => ({
      name,
      examples: (cycle === '2028-2030' ? SUB_TOPIC_EXAMPLES_2028[name] : undefined) ?? SUB_TOPIC_EXAMPLES[name],
    })),
  }));
}

// ── Language you are expected to use (Syl p.25–26) ──────────────────────────

export interface TenseInfo {
  id: string;
  name: string;
  /** What it is for, in plain words. */
  use: string;
  /** The app's own teaching example, with `je` and the verb « jouer ». */
  example: string;
}

/** The indicative tenses the syllabus lists, in speaking order of need. */
export const TENSES: readonly TenseInfo[] = [
  { id: 'present', name: 'Present', use: 'What is true now, and what you usually do.', example: 'Je joue au foot.' },
  { id: 'perfect', name: 'Perfect (passé composé)', use: 'One finished event in the past.', example: 'J’ai joué au foot hier.' },
  { id: 'imperfect', name: 'Imperfect', use: 'How things used to be, or were.', example: 'Quand j’étais petit, je jouais au foot.' },
  { id: 'immediate-future', name: 'Immediate future', use: 'What you are going to do.', example: 'Je vais jouer au foot demain.' },
  { id: 'future', name: 'Future', use: 'What you will do.', example: 'Je jouerai au foot l’année prochaine.' },
  { id: 'conditional', name: 'Conditional', use: 'What you would do, often after « si ».', example: 'Si j’avais le temps, je jouerais plus.' },
  { id: 'pluperfect', name: 'Pluperfect', use: 'What had already happened.', example: 'J’avais déjà joué quand il est arrivé.' },
];

export interface StructureGroup {
  title: string;
  /** True when the syllabus lists it for understanding only ("receptive"), not for you to produce. */
  receptive?: boolean;
  items: readonly string[];
}

/** The rest of the syllabus's list of grammar and structures that matters most to speaking (Syl p.25–26). */
export const STRUCTURE_GROUPS: readonly StructureGroup[] = [
  {
    title: 'Verbs',
    items: [
      'Regular and irregular verbs, including reflexive verbs, in every person',
      'Negative and interrogative forms',
      'The imperative, with tu and vous',
      'Verbs followed by an infinitive, including with à and de',
      'depuis with the present and imperfect, and venir de + infinitive',
      'The perfect infinitive and the present participle',
    ],
  },
  {
    title: 'Understand, but not expected to use',
    receptive: true,
    items: ['The passive voice', 'The subjunctive in commonly used expressions'],
  },
  {
    title: 'Linking and describing',
    items: [
      'Co-ordinating conjunctions (car, donc) and subordinating ones (quand, où, parce que, si, puisque)',
      'Adjective agreement, comparatives and superlatives (plus … que, le meilleur)',
      'Adverbs of time, place, manner and quantity (très, trop, assez, beaucoup)',
      'Prepositions of place, time and movement (chez, devant, avant, jusqu’à)',
    ],
  },
  {
    title: 'Pronouns',
    items: [
      'Personal, reflexive, direct and indirect object pronouns (including their position)',
      'Relative pronouns: qui, que, dont, où',
      'Demonstrative, possessive and disjunctive pronouns',
    ],
  },
  {
    title: 'Numbers, dates and times',
    items: ['All cardinal and ordinal numbers', 'Dates (le 12 septembre), times including the 24-hour clock, and years'],
  },
];

export const STRUCTURES_NOTE =
  'The syllabus says its list “is not intended to be restrictive”. Quality of Language marks the range and accuracy of the structures on it, so the more of them you use correctly, the higher the band.';

// ── Speaking skills and objectives (Syl p.10, p.12–13) ──────────────────────

export const SPEAKING_OBJECTIVES: readonly { id: string; text: string }[] = [
  { id: 'S1', text: 'Communicate clearly and effectively in a range of predictable everyday situations.' },
  { id: 'S2', text: 'Engage in conversations on familiar topics, expressing opinions and feelings.' },
  { id: 'S3', text: 'Use a range of structures and vocabulary with reasonable accuracy.' },
  { id: 'S4', text: 'Demonstrate some ability to maintain interaction.' },
  { id: 'S5', text: 'Show some control of pronunciation and intonation.' },
];

export const SPEAKING_SKILLS: readonly string[] = [
  'Take part in short social exchanges, and meet simple needs: order food and drink, shop, use public transport, ask for and give directions, request information.',
  'Take part in unprepared conversations on familiar topics: family, friends, home, hobbies, education, work, travel.',
  'Describe past events and experiences, hopes and ambitions, and give brief reasons for opinions and plans.',
  'Communicate with reasonable accuracy, using a range of structures, tenses and vocabulary.',
  'Link short points into a connected sequence with simple connectors: et, mais, parce que, puis.',
  'Use strategies to keep the interaction going.',
  'Use pronunciation and intonation to convey meaning and attitude.',
];

export const LEVEL_NOTE =
  'The qualification is designed to develop French at level A2 (Basic User) of the Common European Framework, with some elements of B1 (Independent User).';

// ── The day (TN p.1, p.3, p.5–9; Syl p.19) ──────────────────────────────────

export interface DayStep {
  id: string;
  /** Where it falls in a test that runs to the clock (approximate minutes:seconds), or a word for before and after. */
  when: string;
  title: string;
  /** Rough length; `null` for a moment rather than a stretch. */
  length: string | null;
  marked: boolean;
  /** What happens, in the order it happens. */
  body: readonly string[];
  source: string;
}

export function daySteps(cycle: SyllabusCycle): readonly DayStep[] {
  const notes = notesAllowedInPreparation(cycle);
  return [
    {
      id: 'prep',
      when: 'Before',
      title: 'Preparation room',
      length: '10 min',
      marked: false,
      body: [
        'Your teacher gives you your role-play card and tells you that you have 10 minutes to prepare.',
        notes
          ? 'You may make notes on separate paper. Put your name and candidate number on them: they are collected before the test starts and you will not have them in the room.'
          : 'You must not write anything and you must not make notes. Plan what you will say in your head.',
        'You are supervised under exam conditions the whole time. Exam conditions last until your test is finished.',
        'You are not told the topics of the two conversations, and nobody else is.',
      ],
      source: notes ? 'TN (2028 specimen); Syl 2028–2030 p.19' : 'TN p.5; Syl 2025–2027 p.19',
    },
    {
      id: 'recording',
      when: 'Start',
      title: 'The recording begins',
      length: null,
      marked: false,
      body: [
        'You go to the examination room with your card. The examiner presses record and never pauses or stops the recording.',
        'For the recording, the examiner says their own name, your candidate number, your name, your card number and the date.',
        'From here on, the whole test is in French.',
      ],
      source: 'TN p.6 #1–3',
    },
    {
      id: 'greeting',
      when: '0:00–0:30',
      title: 'Greeting',
      length: 'about 30 s',
      marked: false,
      body: ['A short hello to settle you in. It is not assessed.'],
      source: 'TN p.3, p.6 #4; Syl p.19',
    },
    {
      id: 'rolePlay',
      when: '0:30–2:30',
      title: 'Role play',
      length: 'about 2 min',
      marked: true,
      body: [
        'The examiner reads the scene exactly as printed, then plays a character and asks your five questions.',
        'Some questions come in two parts. The examiner waits for your answer to the first part before asking the second.',
        'A short answer is fine if it gives all the information correctly: it is worth the full 2 marks.',
        'Each answer is marked on its own, out of 2.',
      ],
      source: 'TN p.6 #5–10, p.10',
    },
    {
      id: 'topic1',
      when: '2:30–6:30',
      title: 'Topic conversation 1',
      length: '4 min',
      marked: true,
      body: [
        'The examiner tells you the topic (in French) and asks five questions in order. The topic comes from Area A or B.',
        'If you are brief, the examiner may encourage you to say more.',
        'If the conversation lasts 3½ minutes or less, up to two further questions on the same topic bring it to 4 minutes.',
      ],
      source: 'TN p.3, p.7',
    },
    {
      id: 'topic2',
      when: '6:30–10:30',
      title: 'Topic conversation 2',
      length: '4 min',
      marked: true,
      body: [
        'The same shape on a different topic, from Area C, D or E.',
        'Your Communication and Quality of Language marks cover both conversations together.',
      ],
      source: 'TN p.3, p.8',
    },
    {
      id: 'after',
      when: 'After',
      title: 'The test ends',
      length: null,
      marked: false,
      body: [
        'The examiner takes your candidate card back. You cannot take it out of the room.',
        'Your teacher marks the test with Cambridge’s criteria and writes down the marks. Nobody marks anything during the test, and the examiner does not tell you how you did.',
        'Your school sends your marks to Cambridge, with a sample of recordings for the moderators to check.',
      ],
      source: 'TN p.8 #21–22, p.9 #23–25; Syl p.19',
    },
  ];
}

/** When each paper happens (Syl p.9, p.19, p.50–52 / 28–31). */
export const SCHEDULE_FACTS: readonly { title: string; body: string }[] = [
  {
    title: 'Speaking comes first',
    body: 'Speaking tests are held before the main exam series. Your school gets a test window from Cambridge’s timetable and tells you your day and time.',
  },
  {
    title: 'The written papers',
    body: 'Papers 1, 2 and 4 are sat in the main series. Your school’s exam timetable gives each paper’s date, because every school belongs to one of six Cambridge administrative zones with its own timetable.',
  },
  {
    title: 'Series',
    body: 'June and November. Schools in India can also enter candidates in March.',
  },
];

// ── The rules (TN, Syl) ─────────────────────────────────────────────────────

export type RuleGroupId = 'before' | 'during' | 'examiner' | 'after';

export interface Rule {
  id: string;
  title: string;
  body: string;
  source: string;
}

export interface RuleGroup {
  id: RuleGroupId;
  title: string;
  blurb: string;
  rules: readonly Rule[];
}

export function ruleGroups(cycle: SyllabusCycle): readonly RuleGroup[] {
  const notes = notesAllowedInPreparation(cycle);
  return [
    {
      id: 'before',
      title: 'Before the test',
      blurb: 'What is and is not allowed while you prepare.',
      rules: [
        {
          id: 'topics-secret',
          title: 'The topics are secret',
          body: 'Your teacher must not share the topics of the conversations before your test or during your preparation. You find out each topic when the examiner announces it.',
          source: 'TN p.5',
        },
        {
          id: 'card-late',
          title: 'Your card arrives when preparation starts',
          body: 'Candidate cards are confidential until the moment your 10 minutes of preparation begin.',
          source: 'Syl p.19',
        },
        {
          id: 'prep-conditions',
          title: 'Ten minutes, under exam conditions',
          body: 'You are supervised for the whole 10 minutes, and exam conditions continue until your test is complete.',
          source: 'TN p.5',
        },
        notes
          ? {
              id: 'notes',
              title: 'Notes: allowed in preparation, not in the test',
              body: 'From the 2028 exams you may make notes on separate paper during preparation. Write your name and candidate number on them. They are collected before the test starts and kept by the school until certificates are issued.',
              source: 'Syl 2028–2030 p.19',
            }
          : {
              id: 'notes',
              title: 'No notes in preparation',
              body: 'In the 2025–2027 exams you may not write anything or make notes while you prepare. Read the card and plan in your head. From the 2028 exams this changes.',
              source: 'Syl 2025–2027 p.19; TN p.5',
            },
        {
          id: 'dictionary',
          title: 'No dictionaries',
          body: 'Dictionaries are not allowed in the exam, in preparation or in the test.',
          source: 'Syl p.15; TN p.1',
        },
      ],
    },
    {
      id: 'during',
      title: 'During the test',
      blurb: 'The conditions every test runs under.',
      rules: [
        {
          id: 'recorded',
          title: 'Recorded from start to finish',
          body: 'Every test is recorded, and the recording is never paused or stopped during your test.',
          source: 'TN p.1, p.6 #1',
        },
        {
          id: 'french',
          title: 'French only',
          body: 'Once the recording introduction is done, the examiner asks the questions in French and you answer in French.',
          source: 'TN p.1, p.6 #3',
        },
        {
          id: 'verbatim',
          title: 'Questions are read exactly as printed',
          body: 'The examiner uses the questions and prompts exactly as they appear in Cambridge’s scripts. They never rephrase a question or make one up.',
          source: 'TN p.1',
        },
        {
          id: 'two-part',
          title: 'Two-part questions come one part at a time',
          body: 'When a question has two parts (for example “When…? Why?”), the examiner waits for your answer to the first part before asking the second.',
          source: 'TN p.6 #6, p.7 #13',
        },
        {
          id: 'length',
          title: 'The test does not have to last exactly 10 minutes',
          body: 'A short role play is not padded with extra questions, and a long one does not shorten the conversations. A conversation that lasts 3½ minutes or less gets up to two further questions on the same topic to reach 4 minutes.',
          source: 'TN p.3',
        },
        {
          id: 'card-with-you',
          title: 'Your card stays with you',
          body: 'You take your candidate card into the examination room and give it back when the test ends. You cannot take it away.',
          source: 'TN p.9 #23',
        },
      ],
    },
    {
      id: 'examiner',
      title: 'What the examiner does if you are stuck',
      blurb: 'None of this is a surprise or a penalty: it is the script.',
      rules: [
        {
          id: 'rp-repeat',
          title: 'Role play: one repeat, never a rephrase',
          body: 'If you did not hear or understand a question, it is repeated once, word for word. If you still cannot answer, the examiner moves to the next task. The role play has no alternative questions.',
          source: 'TN p.6 note',
        },
        {
          id: 'q1-2',
          title: 'Conversation questions 1 and 2: repeat, then move on',
          body: 'If you do not give a relevant answer, the question is repeated. If you still do not, the examiner asks the next question.',
          source: 'TN p.7',
        },
        {
          id: 'q3-5',
          title: 'Questions 3, 4 and 5: repeat, alternative, then move on',
          body: 'The question is repeated. If you still do not answer, the examiner asks the alternative question or questions (repeating once if needed), then moves on.',
          source: 'TN p.7',
        },
        {
          id: 'extension',
          title: 'A short answer can get a nudge',
          body: 'If you answer very briefly and could say more, the examiner may ask you for more, for example “Donne-moi plus de détails.” or “Peux-tu me dire autre chose à ce sujet ?”. Take it as a second chance to develop your idea.',
          source: 'TN p.7 #15',
        },
        {
          id: 'acknowledge',
          title: 'The examiner listens and acknowledges',
          body: 'The examiner acknowledges each answer and then moves on. They will not tell you how you are doing, so do not read anything into their reaction.',
          source: 'TN p.7 #14',
        },
      ],
    },
    {
      id: 'after',
      title: 'After the test',
      blurb: 'Marking, moderation and what happens to your result.',
      rules: [
        {
          id: 'marking',
          title: 'Positive marking, best fit',
          body: `Your teacher marks you on what you can do, finding the band that best fits. Role play is marked out of ${ROLE_PLAY.marksPerResponse} for each of ${ROLE_PLAY.tasks} answers. Communication and Quality of Language are each marked out of ${COMMUNICATION.maxMarks} across both conversations. The total is ${TOTAL_MARKS}.`,
          source: 'TN p.10–12; Syl p.19',
        },
        {
          id: 'moderation',
          title: 'Cambridge moderates the marks',
          body: 'Your school submits its marks and a sample of recordings. Cambridge moderates every school’s speaking marks. If several teachers mark at one school, they standardise their marking first.',
          source: 'Syl p.19; TN p.9',
        },
        {
          id: 'no-resubmit',
          title: 'No resubmitting, no carrying forward',
          body: 'A speaking test from a previous series cannot be resubmitted, and your Paper 3 mark cannot be carried forward to a later series.',
          source: cycle === '2028-2030' ? 'Syl 2028–2030 p.29' : 'Syl 2025–2027 p.51',
        },
        {
          id: 'retake',
          title: 'You can retake the whole qualification',
          body: 'You can retake the qualification as many times as you want, in any series your school offers.',
          source: cycle === '2028-2030' ? 'Syl 2028–2030 p.29' : 'Syl 2025–2027 p.51',
        },
        {
          id: 'grades',
          title: 'One grade for the whole qualification',
          body: 'Your grade (A* to G) comes from all four papers together. Speaking is 25% of it. “Ungraded” means below the standard for G.',
          source: cycle === '2028-2030' ? 'Syl 2028–2030 p.9, p.31' : 'Syl 2025–2027 p.9, p.52',
        },
      ],
    },
  ];
}

// ── The checklist ───────────────────────────────────────────────────────────

/** Items the app can tick for you from what the learner has already done. */
export type AutoCheck = 'examDate' | 'guide' | 'rolePlayDrill' | 'coachedExam' | 'examSim';

export interface ChecklistItem {
  id: string;
  text: string;
  /** One line of why, or where. */
  hint?: string;
  /** Ticked by the app from the learner's own history, never by hand. */
  auto?: AutoCheck;
  /** Where the app can take the learner to do it. */
  go?: { label: string; path: string };
}

export interface ChecklistGroup {
  id: string;
  title: string;
  items: readonly ChecklistItem[];
}

export function checklistGroups(cycle: SyllabusCycle): readonly ChecklistGroup[] {
  const notes = notesAllowedInPreparation(cycle);
  return [
    {
      id: 'weeks',
      title: 'In the weeks before',
      items: [
        {
          id: 'date',
          text: 'Put my exam date in the app',
          hint: 'It starts the countdown above and shapes your plan.',
          auto: 'examDate',
        },
        {
          id: 'window',
          text: 'Ask my school when my Paper 3 speaking test is',
          hint: 'Speaking is held before the main series, in a window set by Cambridge’s timetable for your zone.',
        },
        {
          id: 'entry',
          text: 'Check I am entered for all four papers',
          hint: 'Listening, Reading, Speaking and Writing: every candidate sits all four.',
        },
        {
          id: 'access',
          text: 'If I need access arrangements, check my school has applied',
          hint: 'They should be agreed at the start of the course and reflect how you normally work.',
        },
        {
          id: 'guide',
          text: 'Read the exam guide',
          hint: 'Six short chapters on how the test runs and is marked.',
          auto: 'guide',
          go: { label: 'Open the guide', path: '/exam/guide' },
        },
        {
          id: 'topics',
          text: 'Have something to say on every topic area, A to E',
          hint: 'You cannot know your topics in advance, so cover the syllabus list above.',
        },
        {
          id: 'tenses',
          text: 'Practise past, present and future in the same answer',
          hint: 'Add one “would” sentence with si + imperfect + conditional.',
        },
      ],
    },
    {
      id: 'practice',
      title: 'Practice in the app',
      items: [
        {
          id: 'rolePlayDrill',
          text: 'Finish a role-play drill',
          hint: 'Five exchanges, coaching on each answer.',
          auto: 'rolePlayDrill',
          go: { label: 'Open the drill', path: '/exam/role-play' },
        },
        {
          id: 'coachedExam',
          text: 'Finish a full Coached practice',
          hint: 'Feedback after every answer while you learn the shape.',
          auto: 'coachedExam',
          go: { label: 'Choose an exam', path: '/exam' },
        },
        {
          id: 'examSim',
          text: 'Complete an Exam Sim under real conditions',
          hint: 'No help, no pausing, the full 10 minutes of preparation.',
          auto: 'examSim',
          go: { label: 'Choose an exam', path: '/exam' },
        },
        {
          id: 'report',
          text: 'Read an exam report and pick one thing to fix',
          hint: 'One thing at a time moves a band.',
        },
        {
          id: 'phrases',
          text: 'Learn how to ask for a question again, in French',
          hint: '« Pouvez-vous répéter la question, s’il vous plaît ? » is always fine.',
        },
      ],
    },
    {
      id: 'night',
      title: 'The night before',
      items: [
        {
          id: 'light',
          text: 'Do one light run-through, then stop',
          hint: 'Confidence, not new grammar.',
        },
        {
          id: 'place',
          text: 'Check where and when my test is, and plan to arrive early',
        },
        {
          id: 'allowed',
          text: notes ? 'Remember: no dictionary, and no notes in the test room' : 'Remember: no dictionary and no notes of any kind',
          hint: notes ? 'Notes made in preparation are handed in before the test.' : 'You also cannot write anything during preparation.',
        },
        {
          id: 'sleep',
          text: 'Get a proper night’s sleep',
        },
      ],
    },
    {
      id: 'day',
      title: 'On the day',
      items: [
        {
          id: 'prep',
          text: notes
            ? 'Use the 10 minutes: read the card, note a few keywords, guess the questions'
            : 'Use the 10 minutes: read the card, guess the questions, rehearse answers in your head',
          hint: 'Think dates, prices, opinions and plans.',
        },
        {
          id: 'french',
          text: 'Remember that after the introduction everything is in French',
        },
        {
          id: 'listen',
          text: 'Listen for the question word and the time frame',
          hint: 'Answer what was asked, in the tense it was asked in.',
        },
        {
          id: 'repeat',
          text: 'If I did not catch a question, ask for it to be repeated',
          hint: 'It is repeated once, word for word.',
        },
        {
          id: 'develop',
          text: 'In the conversations, give a reason and one more detail',
          hint: 'Opinion + « parce que » + a past or future example.',
        },
        {
          id: 'carry-on',
          text: 'If an answer goes badly, say what I can and carry on',
          hint: 'Each answer is a fresh start; marks are across the whole conversation.',
        },
      ],
    },
  ];
}

export function allChecklistItems(cycle: SyllabusCycle): readonly ChecklistItem[] {
  return checklistGroups(cycle).flatMap((g) => g.items);
}

// ── The countdown ───────────────────────────────────────────────────────────

export type StageId = 'build' | 'sharpen' | 'exam_month' | 'final_week' | 'exam_day';

export interface CountdownStage {
  id: StageId;
  title: string;
  focus: string;
  /** Days before the exam this stage starts; `null` for the first (it starts today). */
  startsDaysBefore: number | null;
}

/** The coach's own stages (coachBrain's exam phases), so the hub and My Plan tell the same story. */
export const COUNTDOWN_STAGES: readonly CountdownStage[] = [
  { id: 'build', title: 'Build', focus: PHASE_FOCUS.build, startsDaysBefore: null },
  { id: 'sharpen', title: 'Sharpen', focus: PHASE_FOCUS.sharpen, startsDaysBefore: PHASE_STARTS_DAYS_BEFORE.sharpen },
  { id: 'exam_month', title: 'Exam month', focus: PHASE_FOCUS.exam_month, startsDaysBefore: PHASE_STARTS_DAYS_BEFORE.exam_month },
  { id: 'final_week', title: 'Final week', focus: PHASE_FOCUS.final_week, startsDaysBefore: PHASE_STARTS_DAYS_BEFORE.final_week },
  { id: 'exam_day', title: 'Exam day', focus: 'warm up gently, speak slowly and develop every answer', startsDaysBefore: 0 },
];

/** The stage a learner with `daysLeft` days to go is in (0 = exam day). */
export function stageForDaysLeft(daysLeft: number): CountdownStage {
  if (daysLeft <= 0) return COUNTDOWN_STAGES[4];
  if (daysLeft <= PHASE_STARTS_DAYS_BEFORE.final_week) return COUNTDOWN_STAGES[3];
  if (daysLeft <= PHASE_STARTS_DAYS_BEFORE.exam_month) return COUNTDOWN_STAGES[2];
  if (daysLeft <= PHASE_STARTS_DAYS_BEFORE.sharpen) return COUNTDOWN_STAGES[1];
  return COUNTDOWN_STAGES[0];
}

/** `YYYY-MM-DD` minus `days` calendar days (pure date arithmetic, no time zone). */
export function dayBefore(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d - days));
  return `${String(t.getUTCFullYear()).padStart(4, '0')}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

export const SOURCES_NOTE =
  'Checked against Cambridge’s published IGCSE French 0520 syllabuses (2025–2027, version 2; and 2028–2030) and the Paper 3 Teacher/Examiner Notes. Cambridge can change details, and your school applies them: for your dates and any special arrangements, your exams officer and cambridgeinternational.org are the final word.';
