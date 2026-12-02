import type { EtiquetteCategory, EtiquetteCategoryId, TuVousNode } from './types';

export const ETIQUETTE_CATEGORIES: readonly EtiquetteCategory[] = [
  {
    id: 'greetings-register',
    title: 'Greetings, register & softeners',
    frTitle: 'Salutations, registre et politesse',
    description:
      'Choose between tu and vous, time bonjour and bonsoir properly, and soften requests so you always sound polite.',
  },
  {
    id: 'food-shops',
    title: 'Bakeries, markets, cafés & dining',
    frTitle: 'Commerces, cafés et table',
    description:
      'Navigate the boulangerie counter, open-air markets, café bills, service compris, and French dinner invitations.',
  },
  {
    id: 'public-social',
    title: 'Public spaces, travel & social life',
    frTitle: 'Espaces publics et vie sociale',
    description:
      'Handle metro and bus etiquette, la bise vs. handshakes, phone calls, and polite ways to apologise or decline.',
  },
  {
    id: 'work-study',
    title: 'Work, school & formal emails',
    frTitle: 'Travail, études et correspondance',
    description:
      'Address teachers, colleagues, and clients appropriately—and close formal French emails without sounding stiff.',
  },
];

export function getEtiquetteCategory(id: EtiquetteCategoryId): EtiquetteCategory {
  const cat = ETIQUETTE_CATEGORIES.find((c) => c.id === id);
  if (!cat) throw new Error(`Unknown etiquette category: ${id}`);
  return cat;
}

export const TU_VOUS_START_ID = 'start';

export const TU_VOUS_TREE: Record<string, TuVousNode> = {
  start: {
    id: 'start',
    kind: 'question',
    prompt: 'Who are you speaking to?',
    subtext: 'French chooses between tu (singular informal) and vous (formal singular or any plural group).',
    options: [
      { label: 'Two or more people at once', nextId: 'plural-vous' },
      { label: 'A child (roughly under 12–14) or a pet', nextId: 'child-tu' },
      { label: 'A stranger, shopkeeper, server, or official', nextId: 'stranger-vous' },
      { label: 'Someone I know socially, at school, or at work', nextId: 'known-person' },
    ],
  },
  'plural-vous': {
    id: 'plural-vous',
    kind: 'result',
    pronoun: 'vous',
    headline: 'Always use vous for a group',
    explanation:
      'Even if you use tu with every individual in the room, addressing two or more people together always requires vous.',
    exampleFr: 'Vous voulez un café, tous les deux ?',
    exampleEn: 'Would you both like a coffee?',
  },
  'child-tu': {
    id: 'child-tu',
    kind: 'result',
    pronoun: 'tu',
    headline: 'Use tu',
    explanation:
      'Adults naturally use tu with young children, teenagers in casual settings, and animals. Children still use vous with unfamiliar adults.',
    exampleFr: 'Tu t’appelles comment ?',
    exampleEn: 'What is your name?',
  },
  'stranger-vous': {
    id: 'stranger-vous',
    kind: 'result',
    pronoun: 'vous',
    headline: 'Start with vous',
    explanation:
      'In shops, cafés, taxis, offices, and on the street, vous is the standard mark of respect—not coldness. Switching to tu without an invitation feels abrupt.',
    exampleFr: 'Excusez-moi, vous auriez l’heure, s’il vous plaît ?',
    exampleEn: 'Excuse me, would you happen to have the time, please?',
    caveat: 'Exception: young adults in very casual student bars or peer-to-peer meetups may shift to tu quickly.',
  },
  'known-person': {
    id: 'known-person',
    kind: 'question',
    prompt: 'What is your relationship with this person?',
    options: [
      { label: 'Friend, classmate, or host-family sibling', nextId: 'friend-tu' },
      { label: 'Colleague of similar rank', nextId: 'colleague-check' },
      { label: 'Teacher, professor, boss, or friend’s parent', nextId: 'authority-check' },
    ],
  },
  'friend-tu': {
    id: 'friend-tu',
    kind: 'result',
    pronoun: 'tu',
    headline: 'Use tu',
    explanation:
      'Among friends, fellow students, and peers in casual clubs or sports teams, tu is warm and expected. Using vous would sound distant.',
    exampleFr: 'Tu viens avec nous ce soir ?',
    exampleEn: 'Are you coming with us tonight?',
  },
  'colleague-check': {
    id: 'colleague-check',
    kind: 'question',
    prompt: 'What is the workplace culture?',
    options: [
      { label: 'Startup, tech, creative team, or they already used tu with me', nextId: 'colleague-tu' },
      { label: 'Traditional company, bank, law firm, or first day', nextId: 'colleague-vous' },
    ],
  },
  'colleague-tu': {
    id: 'colleague-tu',
    kind: 'result',
    pronoun: 'tu',
    headline: 'Use tu (matching the team)',
    explanation:
      'Many modern French workplaces use tu across colleagues—and sometimes even with managers—once introduced. Follow the lead of the person welcoming you.',
    exampleFr: 'Tu peux m’envoyer le fichier quand tu as un moment ?',
    exampleEn: 'Can you send me the file when you have a moment?',
  },
  'colleague-vous': {
    id: 'colleague-vous',
    kind: 'result',
    pronoun: 'vous',
    headline: 'Begin with vous until invited',
    explanation:
      'In formal workplaces, start with vous. Often a colleague will say « On peut se tutoyer ? » (Can we use tu?), which is your green light.',
    exampleFr: 'Est-ce que vous avez reçu mon message ?',
    exampleEn: 'Did you receive my message?',
  },
  'authority-check': {
    id: 'authority-check',
    kind: 'question',
    prompt: 'Have they explicitly asked you to use tu (« On se tutoie ? »)?',
    options: [
      { label: 'No, not yet', nextId: 'authority-vous' },
      { label: 'Yes, they suggested « On se tutoie »', nextId: 'authority-tu' },
    ],
  },
  'authority-vous': {
    id: 'authority-vous',
    kind: 'result',
    pronoun: 'vous',
    headline: 'Keep using vous',
    explanation:
      'With teachers, professors, managers, and your friends’ parents, vous shows respect. Wait for the older or senior person to propose switching.',
    exampleFr: 'Madame, pourriez-vous répéter la dernière phrase ?',
    exampleEn: 'Madam, could you repeat the last sentence?',
  },
  'authority-tu': {
    id: 'authority-tu',
    kind: 'result',
    pronoun: 'tu',
    headline: 'Switch to tu warmly',
    explanation:
      'Once an older person, host parent, or manager invites you to tutoyer, accept graciously and stick to tu—switching back to vous can feel awkward.',
    exampleFr: 'Avec plaisir ! Tu prends un thé ?',
    exampleEn: 'Gladly! Would you like some tea?',
  },
};
