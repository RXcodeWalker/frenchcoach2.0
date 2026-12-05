import type { Screen } from '../types/index';

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  color: string;
  locked: boolean;
  badge?: string;
  screen?: Screen;
  tab?: string;
  /**
   * Offline support: true when the mode can't work without a connection (live
   * speech recognition, AI, or server-side data). Everything else runs from
   * the app's own code and this device's data, so it works offline once the
   * app has been opened online. Explore greys these out while offline.
   */
  needsConnection?: true;
}

export const FEATURES: FeatureCard[] = [
  { id: 'speaking', title: 'Speaking Arena', description: 'Timed speaking challenges', icon: '🎤', category: 'Speak & Listen', color: '#EF4444', locked: true, screen: 'speaking-arena', needsConnection: true },
  { id: 'speed', title: 'Speed Speaking', description: 'Race against the clock', icon: '⏱', category: 'Speak & Listen', color: '#06B6D4', locked: true, screen: 'speed-speaking', needsConnection: true },
  { id: 'scenario_arch', title: 'Scenario Architect', description: 'Build custom AI roleplays on the fly', icon: '🏗️', category: 'Speak & Listen', color: '#7C3AED', locked: false, screen: 'scenario-architect', badge: 'AI', needsConnection: true },
  { id: 'daily_news', title: 'Daily News Flash', description: 'A new French story every day: listen, check, then report it', icon: '📻', category: 'Speak & Listen', color: '#7C3AED', locked: false, badge: 'New', screen: 'daily-news', needsConnection: true },
  { id: 'dictee', title: 'Dictée', description: 'Listen to French, then type what you hear', icon: '🎧', category: 'Speak & Listen', color: '#EC4899', locked: false, screen: 'dictee', badge: 'New', needsConnection: true },
  // no `needsConnection`: Type it and Hear it work offline once the app has loaded; Say it checks the connection itself
  { id: 'verb_gym', title: 'Verb Gym', description: 'Endless conjugation drills: type it, say it, or hear it and pick it', icon: '🏋️', category: 'Words & Grammar', color: '#10B981', locked: false, screen: 'verb-gym', badge: 'New' },
  // no `needsConnection`: building and Hear it work offline once the app has loaded; Say it checks the connection itself
  // no `needsConnection`: every word is in the app and the marking is local
  { id: 'gender_detective', title: 'Gender Detective', description: 'Noun-ending clues to un or une, and the words that break them', icon: '🔍', category: 'Words & Grammar', color: '#10B981', locked: false, screen: 'gender-detective', badge: 'New' },
  { id: 'answer_builder', title: 'Answer Builder', description: 'Build a developed answer from parts, then say it', icon: '🧱', category: 'Speak & Listen', color: '#F59E0B', locked: false, screen: 'answer-builder', badge: 'New' },
  { id: 'listening', title: 'Listening Mode', description: 'Train your ear with native audio', icon: '🎧', category: 'Speak & Listen', color: '#EC4899', locked: true, screen: 'listening-mode' },
  { id: 'accent', title: 'Accent Analyzer', description: 'AI-powered accent scoring', icon: '🎯', category: 'Speak & Listen', color: '#06B6D4', locked: false, screen: 'accent-analyzer', needsConnection: true },
  { id: 'ai_chat', title: 'AI Conversations', description: 'Chat with an AI tutor in French', icon: '🤖', category: 'Speak & Listen', color: '#06B6D4', locked: true, badge: 'New' },
  { id: 'sentence_rebuild', title: 'Sentence Rebuilder', description: 'Put scrambled French words back in order', icon: '🧩', category: 'Words & Grammar', color: '#10B981', locked: false, screen: 'sentence-rebuilder', badge: 'New' },
  { id: 'rapid_fire', title: 'Rapid Fire', description: 'Translate as fast as you can', icon: '⚡', category: 'Words & Grammar', color: '#F59E0B', locked: false, screen: 'rapid-fire' },
  { id: 'word_drop', title: 'Word Drop', description: 'Type translations before words hit the ground!', icon: '☄️', category: 'Words & Grammar', color: '#10B981', locked: false, screen: 'word-drop', badge: 'New' },
  { id: 'emoji_master', title: 'Emoji Master', description: 'Decode French from emojis — Arena, Blitz, and more', icon: '🎨', category: 'Words & Grammar', color: '#FACC15', locked: false, screen: 'emoji-master', badge: 'New' },
  { id: 'boss_battle', title: 'Boss Battles', description: 'Defeat grammar bosses', icon: '👾', category: 'Words & Grammar', color: '#EF4444', locked: false, screen: 'boss-battle' },
  { id: 'question_detective', title: 'Question Detective', description: 'Learn what each French question word is asking for', icon: '🔍', category: 'Words & Grammar', color: '#7C3AED', locked: false, screen: 'question-detective', badge: 'New' },
  { id: 'grammar_repair', title: 'Grammar Repair', description: 'Fix errors in your writing instantly', icon: '🔧', category: 'Words & Grammar', color: '#7C3AED', locked: true },
  { id: 'fluency_trainer', title: 'Fluency Trainer', description: 'Your speed and pauses, plus the 60-45-30 s drill', icon: '⏱', category: 'Insights & Plan', color: '#10B981', locked: false, screen: 'fluency', badge: 'New' },
  { id: 'my_plan', title: 'My Plan', description: 'Your path to the exam: today, this week and every stage after', icon: '🗺', category: 'Insights & Plan', color: '#7C3AED', locked: false, screen: 'plan', badge: 'New' },
  // no `needsConnection`: every guide and reference hub is bundled in the app
  { id: 'resources', title: 'Guides & Reference Library', description: 'Exam guides, model answers, grammar, vocab, and tools', icon: '📚', category: 'Insights & Plan', color: '#7C3AED', locked: false, screen: 'resources' },
  { id: 'challenges', title: 'Challenges', description: 'Weekly competitive events', icon: '⚔', category: 'Compete & Rewards', color: '#EF4444', locked: true, screen: 'challenges' },
  { id: 'daily_challenge', title: 'Daily Challenge', description: 'Same 8 sentences for everyone, once a day', icon: '📅', category: 'Compete & Rewards', color: '#F59E0B', locked: false, screen: 'daily-challenge', needsConnection: true, badge: 'New' },
  { id: 'league', title: 'Leagues', description: 'Climb from Bronze to Diamond each week', icon: '🛡', category: 'Compete & Rewards', color: '#F59E0B', locked: false, screen: 'league', needsConnection: true, badge: 'New' },
  { id: 'classe_live', title: 'Classe Live', description: 'Join your class’s live game with the code on the board', icon: '📡', category: 'Compete & Rewards', color: '#7C3AED', locked: false, screen: 'live', needsConnection: true, badge: 'New' },
  { id: 'rankings', title: 'Rankings', description: 'See where you stand', icon: '🥇', category: 'Compete & Rewards', color: '#F59E0B', locked: false, screen: 'rankings', needsConnection: true },
  { id: 'xp_shop', title: 'Shop', description: 'Spend gems on streak safety and your look', icon: '🛍', category: 'Compete & Rewards', color: '#F59E0B', locked: false, screen: 'shop', needsConnection: true },
  { id: 'mystery_box', title: 'Mystery Box', description: 'Open a daily box for rewards', icon: '🎁', category: 'Compete & Rewards', color: '#EC4899', locked: false, screen: 'mystery-box', needsConnection: true },
  { id: 'survival', title: 'Survival Mode', description: 'How long can you keep going?', icon: '🏝', category: 'Compete & Rewards', color: '#F97316', locked: true, screen: 'survival' },
  { id: 'missions', title: 'Daily Missions', description: 'Complete 3 challenges for bonus XP', icon: '🎯', category: 'Compete & Rewards', color: '#7C3AED', locked: true },
  { id: 'seasonal', title: 'Seasonal Events', description: 'Limited-time themed challenges', icon: '🎄', category: 'Compete & Rewards', color: '#EC4899', locked: true },
  { id: 'groups', title: 'Study Groups', description: 'Learn together in groups', icon: '👥', category: 'Compete & Rewards', color: '#10B981', locked: true },
];

export const CATEGORIES = ['Speak & Listen', 'Words & Grammar', 'Insights & Plan', 'Compete & Rewards'];
