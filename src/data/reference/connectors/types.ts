export type ConnectorLevel = 'A2' | 'B1' | 'B2';

export type ConnectorRegister = 'spoken' | 'neutral' | 'formal';

export interface ConnectorItem {
  fr: string;
  en: string;
  level: ConnectorLevel;
  register: ConnectorRegister;
  grammarNote: string;
  exampleFr: string;
  exampleEn: string;
  subjunctiveTip?: string;
}

export interface UpgradeSentencePair {
  basicFr: string;
  upgradedFr: string;
  upgradedEn: string;
  connectorUsed: string;
  whyItWorks: string;
}

export interface ConnectorCategory {
  slug: string;
  title: string;
  frTitle: string;
  summary: string;
  examTip: string;
  subjunctiveReminder?: string;
  connectors: readonly ConnectorItem[];
  upgrades: readonly UpgradeSentencePair[];
  relatedSlugs: readonly string[];
}
