export type TimePeriod = 'morning' | 'afternoon' | 'evening';

export type NoteCategory = 'word' | 'idea' | 'learning';

export type DialogueTone = 'sarcastic' | 'energetic' | 'calm' | 'brief';

export type ChibiExpression = 'happy' | 'excited' | 'smug' | 'angry' | 'dizzy' | 'peek';

export type ChibiPoseKind =
  | 'idle'
  | 'remind'
  | 'drag'
  | 'tap'
  | 'multiTap'
  | 'celebrate';

export interface DayTask {
  id: string;
  title: string;
  period: TimePeriod;
  completed: boolean;
  reminderTime?: string;
  createdAt: number;
}

export interface QuickNote {
  id: string;
  content: string;
  detail?: string;
  category: NoteCategory;
  reviewedCount: number;
  lastReviewedAt?: number;
  createdAt: number;
}

export interface CharacterPack {
  id: string;
  name: string;
  roleTitle: string;
  worldLabel: string;
  archetype: 'onepiece' | 'jjk' | 'blackclover' | 'custom';
  description: string;
  avatarUrl: string;
  // Transformation / Fusion form
  transformedAvatarUrl?: string;
  transformedName?: string;
  transformedRoleTitle?: string;
  transformationLabel?: string;
  transformedBubbleBg?: string;
  transformedBubbleText?: string;
  transformedBubbleBorder?: string;
  transformedAccentHex?: string;
  transformedToneTemplates?: Record<DialogueTone, string[]>;
  // Base bubble styling
  bubbleBg: string;
  bubbleText: string;
  bubbleBorder: string;
  accentHex: string;
  toneTemplates: Record<DialogueTone, string[]>;
  multiTapQuotes: string[];
  postponeQuotes: string[];
  runawayQuote: string;
  celebrateQuote: string;
  signatureMoveTitle: string;
  signatureQuote: string;
  poseCatalog: Record<ChibiPoseKind, string>;
  isCustom?: boolean;
}

export interface MascotSettings {
  activePackId: string;
  transformed: boolean;
  tone: DialogueTone;
  sizePx: number;
  opacity: number;
  visible: boolean;
  minimized: boolean;
  quietNotifications: boolean;
  autoRoam: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  posX: number;
  posY: number;
}

export interface DayMateBackup {
  app: 'DayMate';
  version: number;
  exportedAt: string;
  tasks: DayTask[];
  notes: QuickNote[];
  customPacks: CharacterPack[];
  mascotSettings: MascotSettings;
  darkMode: boolean;
}
