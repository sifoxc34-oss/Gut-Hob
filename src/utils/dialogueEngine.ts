import {
  CharacterPack,
  ChibiExpression,
  DayTask,
  DialogueTone,
  QuickNote,
  TimePeriod,
} from '../types/daymate';

export interface GeneratedSpeech {
  text: string;
  sourceLabel: string;
  sourceType: 'note' | 'task' | 'ambient' | 'reaction';
  expression: ChibiExpression;
  linkedTaskId?: string;
  linkedNoteId?: string;
  transformedActive?: boolean;
}

const FALLBACK_ITEMS: Record<DialogueTone, string[]> = {
  sarcastic: [
    'أضف ملاحظة أو مهمة واحدة على الأقل كي لا أظل أحدق في الفراغ!',
    'قائمتك فارغة بشكل مريب... هل انتهيت حقاً أم نسيت أن تكتبها؟',
  ],
  energetic: [
    'يوم جديد بانتظار أفكارك! أضف مهمة صغيرة أو كلمة جديدة لننطلق!',
    'كل مغامرة عظيمة تبدأ بملاحظة واحدة في مفكرتك!',
  ],
  calm: [
    'لحظة هادئة ممتازة لترتيب أولوية واحدة أو تدوين فكرة عابرة.',
    'لا بأس بيوم خفيف؛ دوّن ما يخطر ببالك بهدوء.',
  ],
  brief: ['لا مهام معلّقة الآن.', 'أضف ملاحظة سريعة.'],
};

function shortenText(input: string, maxLen = 46): string {
  const clean = input.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export function getCurrentTimePeriod(date = new Date()): TimePeriod {
  const h = date.getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export function getPeriodArabicLabel(period: TimePeriod): string {
  if (period === 'morning') return 'الصباح';
  if (period === 'afternoon') return 'بعد الظهر';
  return 'المساء';
}

export function getEffectivePackIdentity(pack: CharacterPack, transformed: boolean) {
  const useTransformed = Boolean(transformed && pack.transformedAvatarUrl);
  return {
    isTransformed: useTransformed,
    displayName: (useTransformed && pack.transformedName) || pack.name,
    displayRole: (useTransformed && pack.transformedRoleTitle) || pack.roleTitle,
    avatarUrl: (useTransformed && pack.transformedAvatarUrl) || pack.avatarUrl,
    bubbleBg: (useTransformed && pack.transformedBubbleBg) || pack.bubbleBg,
    bubbleText: (useTransformed && pack.transformedBubbleText) || pack.bubbleText,
    bubbleBorder: (useTransformed && pack.transformedBubbleBorder) || pack.bubbleBorder,
    accentHex: (useTransformed && pack.transformedAccentHex) || pack.accentHex,
    toneTemplates: (useTransformed && pack.transformedToneTemplates) || pack.toneTemplates,
  };
}

export function generateOfflineSpeech(
  pack: CharacterPack,
  tone: DialogueTone,
  notes: QuickNote[],
  tasks: DayTask[],
  preferSource?: 'note' | 'task',
  explicitItemText?: string,
  explicitTaskId?: string,
  explicitNoteId?: string,
  transformed = false
): GeneratedSpeech {
  const identity = getEffectivePackIdentity(pack, transformed);
  const defaultExpression: ChibiExpression =
    pack.archetype === 'jjk'
      ? 'smug'
      : pack.archetype === 'blackclover'
      ? 'excited'
      : 'happy';

  if (explicitItemText) {
    const templates = identity.toneTemplates[tone] || identity.toneTemplates.calm;
    const pickedTemplate = templates[Math.floor(Math.random() * templates.length)];
    return {
      text: pickedTemplate.replace('{item}', shortenText(explicitItemText)),
      sourceLabel: explicitTaskId ? 'تذكير مهمة' : 'مراجعة ملاحظة',
      sourceType: explicitTaskId ? 'task' : 'note',
      expression: defaultExpression,
      linkedTaskId: explicitTaskId,
      linkedNoteId: explicitNoteId,
      transformedActive: identity.isTransformed,
    };
  }

  const pendingTasks = tasks.filter((t) => !t.completed);
  const currentPeriod = getCurrentTimePeriod();
  const currentPeriodTasks = pendingTasks.filter((t) => t.period === currentPeriod);

  const useNote =
    preferSource === 'note'
      ? notes.length > 0
      : preferSource === 'task'
      ? pendingTasks.length === 0 && notes.length > 0
      : notes.length > 0 && (pendingTasks.length === 0 || Math.random() > 0.55);

  if (useNote && notes.length > 0) {
    const sorted = [...notes].sort((a, b) => a.reviewedCount - b.reviewedCount);
    const pool = sorted.slice(0, Math.min(3, sorted.length));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const templates = identity.toneTemplates[tone] || identity.toneTemplates.calm;
    const pickedTemplate = templates[Math.floor(Math.random() * templates.length)];

    return {
      text: pickedTemplate.replace('{item}', shortenText(chosen.content)),
      sourceLabel:
        chosen.category === 'word'
          ? 'تذكير كلمة محفوظة'
          : chosen.category === 'learning'
          ? 'تذكير تعلّم'
          : 'تذكير فكرة',
      sourceType: 'note',
      expression: defaultExpression,
      linkedNoteId: chosen.id,
      transformedActive: identity.isTransformed,
    };
  }

  if (pendingTasks.length > 0) {
    const taskPool = currentPeriodTasks.length > 0 ? currentPeriodTasks : pendingTasks;
    const chosenTask = taskPool[Math.floor(Math.random() * taskPool.length)];
    const templates = identity.toneTemplates[tone] || identity.toneTemplates.calm;
    const pickedTemplate = templates[Math.floor(Math.random() * templates.length)];

    return {
      text: pickedTemplate.replace('{item}', shortenText(chosenTask.title)),
      sourceLabel: `تذكير ${getPeriodArabicLabel(chosenTask.period)}`,
      sourceType: 'task',
      expression: defaultExpression,
      linkedTaskId: chosenTask.id,
      transformedActive: identity.isTransformed,
    };
  }

  const fallbacks = FALLBACK_ITEMS[tone];
  return {
    text: fallbacks[Math.floor(Math.random() * fallbacks.length)],
    sourceLabel: 'رفيق التذكير',
    sourceType: 'ambient',
    expression: defaultExpression,
    transformedActive: identity.isTransformed,
  };
}

export function generateMultiTapReaction(
  pack: CharacterPack,
  isDizzy: boolean,
  transformed = false
): GeneratedSpeech {
  const quote =
    pack.multiTapQuotes[Math.floor(Math.random() * pack.multiTapQuotes.length)] ||
    'توقف عن النقر على رأسي! اذهب وأنجز ملاحظتك!';
  const label =
    pack.archetype === 'jjk'
      ? 'تحذير سوكونا!'
      : pack.archetype === 'blackclover'
      ? 'صرخة واندماج ليبي!'
      : isDizzy
      ? 'ضحكة Gear 5!'
      : 'رد فعل سريع!';
  return {
    text: quote,
    sourceLabel: label,
    sourceType: 'reaction',
    expression: isDizzy ? 'dizzy' : 'angry',
    transformedActive: transformed,
  };
}

export function generatePostponeReaction(
  pack: CharacterPack,
  taskTitle: string,
  nextPeriod: TimePeriod,
  transformed = false
): GeneratedSpeech {
  const periodLabel = getPeriodArabicLabel(nextPeriod);
  const templates =
    pack.postponeQuotes && pack.postponeQuotes.length > 0
      ? pack.postponeQuotes
      : ['تم تأجيل «{item}» إلى {period} — سأذكرك بها لاحقاً!'];
  const picked = templates[Math.floor(Math.random() * templates.length)];
  return {
    text: picked
      .replace('{item}', shortenText(taskTitle, 32))
      .replace('{period}', periodLabel),
    sourceLabel: `تأجيل إلى ${periodLabel}`,
    sourceType: 'reaction',
    expression: pack.archetype === 'jjk' ? 'smug' : 'peek',
    transformedActive: transformed,
  };
}

export function generateRunawayReaction(pack: CharacterPack, transformed = false): GeneratedSpeech {
  return {
    text: pack.runawayQuote,
    sourceLabel: 'انتقال 3D خاطف',
    sourceType: 'reaction',
    expression: 'peek',
    transformedActive: transformed,
  };
}

export function generateCelebrateReaction(pack: CharacterPack, transformed = false): GeneratedSpeech {
  return {
    text: pack.celebrateQuote,
    sourceLabel: 'إنجاز رائع',
    sourceType: 'reaction',
    expression: 'excited',
    transformedActive: transformed,
  };
}

export function generateSignatureMoveSpeech(
  pack: CharacterPack,
  notes: QuickNote[],
  tasks: DayTask[],
  transformed = true
): GeneratedSpeech {
  const pending = tasks.filter((t) => !t.completed);
  const currentPeriod = getCurrentTimePeriod();
  const periodPending = pending.filter((t) => t.period === currentPeriod);
  const taskPool = periodPending.length > 0 ? periodPending : pending;

  const pickedTask = taskPool.length > 0 ? taskPool[Math.floor(Math.random() * taskPool.length)] : null;
  const pickedNote = notes.length > 0 ? notes[Math.floor(Math.random() * notes.length)] : null;

  const targetText = pickedTask?.title || pickedNote?.content || 'ملاحظاتك اليوم';
  const quoteTemplate =
    pack.signatureQuote || 'حركتي الخاصة لإنجاز «{item}» بأقصى طاقة!';
  return {
    text: quoteTemplate.replace('{item}', shortenText(targetText)),
    sourceLabel: pack.signatureMoveTitle || 'حركة التحوّل ✨',
    sourceType: pickedTask ? 'task' : pickedNote ? 'note' : 'reaction',
    expression: pack.archetype === 'jjk' ? 'smug' : 'excited',
    linkedTaskId: pickedTask?.id,
    linkedNoteId: !pickedTask ? pickedNote?.id : undefined,
    transformedActive: transformed,
  };
}
