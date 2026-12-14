import luffyBaseImg from '../assets/images/anime_3d_luffy_base_1797218323635.jpg';
import luffyGear5Img from '../assets/images/anime_3d_luffy_gear5_1797218324191.jpg';
import yujiBaseImg from '../assets/images/anime_3d_yuji_base_1797218324501.jpg';
import sukunaFormImg from '../assets/images/anime_3d_sukuna_form_1797218324777.jpg';
import astaBaseImg from '../assets/images/anime_3d_asta_base_1797218326784.jpg';
import astaUnionImg from '../assets/images/anime_3d_asta_union_1797218325974.jpg';
import { CharacterPack, DayTask, MascotSettings, QuickNote } from '../types/daymate';

export const BUILTIN_CHARACTER_PACKS: CharacterPack[] = [
  {
    id: 'onepiece-chibi',
    name: 'لوفي',
    roleTitle: 'قبطان الطاقم · هيئة الأنمي 3D',
    worldLabel: 'ون بيس · تحوّل Gear 5',
    archetype: 'onepiece',
    description:
      'يظهر بأبعاده الحقيقية في الأنمي، وعند الحماس أو التذكير الممتع يتحوّل إلى Gear 5 (الشعر والأزياء البيضاء والقفز المطاطي الكوميدي) ليذكّرك بملاحظاتك كأنها مغامرة.',
    avatarUrl: luffyBaseImg,
    transformedAvatarUrl: luffyGear5Img,
    transformedName: 'لوفي Gear 5',
    transformedRoleTitle: 'إيقاظ نيكا · قفز مطاطي فوضوي',
    transformationLabel: 'تحوّل Gear 5',
    transformedBubbleBg: 'bg-slate-50 dark:bg-slate-800',
    transformedBubbleText: 'text-slate-900 dark:text-slate-50',
    transformedBubbleBorder: 'border-violet-400 dark:border-violet-400',
    transformedAccentHex: '#7C3AED',
    bubbleBg: 'bg-amber-50 dark:bg-amber-950/95',
    bubbleText: 'text-amber-950 dark:text-amber-50',
    bubbleBorder: 'border-amber-400 dark:border-amber-700',
    accentHex: '#DC2626',
    toneTemplates: {
      sarcastic: [
        'هل نسيت خريطة اليوم وذهبت تبحث عن اللحم بدلاً من «{item}»؟!',
        'شيشيشي! معدتي تقرقر وأنت ما زلت تؤجّل مغامرة «{item}»!',
        'يا رفيق الطاقم! إن لم تنجز «{item}» الآن سآكل وجبتك الخفيفة!',
      ],
      energetic: [
        'مغامرة جديدة!! «{item}» هي الكنز القادم في رحلتنا اليوم — لننطلق!',
        'هيا يا طاقم! قفزة واحدة ونحقق «{item}» قبل أن يبرد اللحم!',
        'أحسنت حفظ «{item}»! هذه الملاحظة تلمع مثل الون بيس نفسه!',
      ],
      calm: [
        'استراحة هادئة على سطح السفينة؛ مرّ سريعاً على «{item}» ثم نكمل الإبحار.',
        'حتى القبطان يحتاج لحظة هدوء لمراجعة خريطة «{item}».',
        'تذكير لطيف من الطاقم: «{item}» بانتظار لمستك متى شئت.',
      ],
      brief: [
        'كنز اليوم: «{item}»!',
        'هيا ننجز «{item}»!',
        'تذكير الطاقم: «{item}».',
      ],
    },
    transformedToneTemplates: {
      sarcastic: [
        'أهاهاها!! تحوّلت إلى Gear 5 لأنك ما زلت تؤجل «{item}»!! قفزة مطاطية للمفكرة فوراً!!',
        'شيشيشي!! حتى السحاب صار يضحك على تأجيل «{item}» — هيا أنهِها الآن!',
      ],
      energetic: [
        'إيقاظ Gear 5!! «{item}» صارت أسهل وأمتع مغامرة في العالم!! هيا بنا!!',
        'أهاهاها!! طاقة مطاطية لا تتوقف حتى تنهي «{item}» وتحتفل مع الطاقم!!',
      ],
      calm: [
        'حتى بضحكة Gear 5 البيضاء، مراجعة «{item}» لن تأخذ منك إلا لحظات خفيفة.',
        'بكل خفّة السحاب الأبيض: ألقِ نظرة سريعة على «{item}».',
      ],
      brief: ['Gear 5: «{item}»!!', 'هيا ننجز «{item}» بمرح!'],
    },
    multiTapQuotes: [
      'أوي! توقف عن نقر قبعتي القشية! سأتحوّل وأجرك إلى مفكرتك الآن!!',
      'أهاهاها! دوّختني يا هذا — اذهب وأنجز ملاحظتك قبل أن أقفز فوق الشاشة!',
    ],
    postponeQuotes: [
      'شيشيشي! أجّلنا «{item}» إلى {period} — بس جهّز اللحم بعد الإنجاز!',
      'أهاها! رحلة «{item}» ستكمل في {period} بقفزة مطاطية أسرع!',
    ],
    runawayQuote: 'شيشيشي! انطلقت في الفضاء إلى الطرف الآخر! لن تمسك بي قبل مراجعة ملاحظة!',
    celebrateQuote: 'أهاهاها!! رائع جداً!! هذا يستحق وليمة لحم واحتفال Gear 5!!',
    signatureMoveTitle: 'إيقاظ Gear 5 — قفزة السحاب ☁️',
    signatureQuote: 'أهاهاها!! Gear 5 جاهز!! سنحوّل «{item}» إلى أمتع انتصار اليوم!!',
    poseCatalog: {
      idle: 'وقفة القبطان مع التلويح والميلان 3D',
      remind: 'تحوّل Gear 5 والقفز المطاطي في العمق',
      tap: 'حركة تحدٍ وتذكير بكنز الملاحظة',
      multiTap: 'ضحكة فوضوية ودوران مطاطي 3D',
      drag: 'تدلّي متأرجح والتفاف نحو اتجاه السحب',
      celebrate: 'وثبة نيكا البيضاء مع السحاب والنجوم',
    },
  },
  {
    id: 'jjk-chibi',
    name: 'إيتادوري يوجي',
    roleTitle: 'طالب الجوجوتسو · هيئة الأنمي 3D',
    worldLabel: 'جوجوتسو كايسن · تحوّل سوكونا',
    archetype: 'jjk',
    description:
      'يظهر إيتادوري بهيئته النشطة في الأنمي، وعند التأجيل أو التذكير الحازم يتحوّل إلى سوكونا بعلامات الوجه وابتسامته الساخرة ("هل تظن أنك تستطيع تجاهل هذه الملاحظة؟").',
    avatarUrl: yujiBaseImg,
    transformedAvatarUrl: sukunaFormImg,
    transformedName: 'سوكونا',
    transformedRoleTitle: 'ملك اللعنات · تذكير ساخر وحازم',
    transformationLabel: 'تحوّل سوكونا',
    transformedBubbleBg: 'bg-slate-950 dark:bg-slate-900',
    transformedBubbleText: 'text-rose-50',
    transformedBubbleBorder: 'border-rose-500 dark:border-rose-500',
    transformedAccentHex: '#E11D48',
    bubbleBg: 'bg-slate-900 dark:bg-slate-800',
    bubbleText: 'text-slate-50',
    bubbleBorder: 'border-rose-400 dark:border-rose-500',
    accentHex: '#F43F5E',
    toneTemplates: {
      sarcastic: [
        'يا صاح! حتى سوكونا يسخر من تأجيلك لمهمة «{item}» — لننهِها قبل أن يتدخل!',
        'همم؟ ما زلت تنظر إلى «{item}»؟ أسرع قبل أن يظهر ملك اللعنات في الفقاعة!',
      ],
      energetic: [
        'هيا بنا!! أستطيع إنجاز «{item}» بلكمة تركيز واحدة معك الآن!',
        'طاقة متجددة! أغلق «{item}» الآن وسأكون في صفك دائماً!',
      ],
      calm: [
        'خذ نفساً وركّز على «{item}» لبضع دقائق هادئة، الأمر أسهل مما يبدو.',
        'تذكير سريع من يوجي: «{item}» تنتظرك بهدوء متى كنت جاهزاً.',
      ],
      brief: [
        'مهمتك الآن: «{item}».',
        'ركّز وأنجز «{item}»!',
      ],
    },
    transformedToneTemplates: {
      sarcastic: [
        'هل تظن أنك تستطيع تجاهل هذه الملاحظة «{item}»؟! مثير للشفقة... أنجزها الآن!',
        'همم؟ تؤجّل «{item}» أمام ملك اللعنات؟ اعرف مكانك وافتح مهمتك فوراً!',
        'بمجرد أن التفتُّ إليك رأيت «{item}» مهملة... أضحكتني أيها الكسول!',
      ],
      energetic: [
        'انتبه! ضريح اللعنات سيقطع التسويف حول «{item}» إذا بدأت الآن!',
        'لا تضيّع وقتي؛ أسقط مهمة «{item}» بضربة واحدة!',
      ],
      calm: [
        'سوكونا يراقب بصمت... أنهِ «{item}» بهدوء كي لا أرفع حاجبي أكثر.',
        'خمس دقائق تكفي لإسكات هذا التذكير عبر إنجاز «{item}».',
      ],
      brief: [
        'نفّذ «{item}» أيها البشري.',
        'تجاهل «{item}» مرفوض!',
      ],
    },
    multiTapQuotes: [
      'سوكونا: «تجّرؤ على لمس وجهي مجدداً؟! اذهب وأنجز ملاحظتك قبل أن ألتفت إليك!»',
      'يوجي: «مهلاً مهلاً!! سوكونا على وشك الغضب — أنجز مهمتك الآن!»',
    ],
    postponeQuotes: [
      'سوكونا: «أجّلت «{item}» إلى {period}؟ هل تظن أنك تستطيع تجاهلها طويلاً؟!»',
      'يوجي: «نقلنا «{item}» إلى {period}، لكن سوكونا وضعها تحت المراقبة!»',
    ],
    runawayQuote: 'انزلاق خاطف في الفضاء إلى الحافة الأخرى! لن تهرب من مراقبة سوكونا!',
    celebrateQuote: 'يوجي: «ممتاز!! حتى سوكونا اعترف بإنجازك هذه المرة!»',
    signatureMoveTitle: 'تبادل سوكونا — ملك اللعنات 👹',
    signatureQuote: 'هل تظن أنك تستطيع تجاهل «{item}»؟! سوكونا يراقبك حتى تنجزها!',
    poseCatalog: {
      idle: 'وقفة إيتادوري النشطة أو هيبة سوكونا 3D',
      remind: 'تحوّل سوكونا والانزلاق الساخر في الفضاء',
      tap: 'إشارة يد واثقة وتذكير بالمهمة المتأخرة',
      multiTap: 'انفعالات ساخرة والتفاف سريع 3D',
      drag: 'دوران وميلان 3D متزن مع اتجاه السحب',
      celebrate: 'لكمة انتصار وتبدّل نظيف',
    },
  },
  {
    id: 'asta-chibi',
    name: 'أستا',
    roleTitle: 'فارس السحر · هيئة الأنمي 3D',
    worldLabel: 'بلاك كلوفر · اندماج ليبي',
    archetype: 'blackclover',
    description:
      'يظهر أستا وسيفه بأبعاد الأنمي الحقيقية، وعند الذروة أو التذكير الحماسي يندمج مع شيطانه ليبي (الدرع الأسود والأجنحة والقرون) ليدفعك لإتمام المهمة فوراً.',
    avatarUrl: astaBaseImg,
    transformedAvatarUrl: astaUnionImg,
    transformedName: 'أستا × ليبي (الاندماج)',
    transformedRoleTitle: 'اتحاد مضاد السحر · اندفاع قتالي',
    transformationLabel: 'اندماج ليبي',
    transformedBubbleBg: 'bg-zinc-950 dark:bg-zinc-900',
    transformedBubbleText: 'text-rose-100',
    transformedBubbleBorder: 'border-rose-600 dark:border-rose-500',
    transformedAccentHex: '#DC2626',
    bubbleBg: 'bg-emerald-50 dark:bg-emerald-950/95',
    bubbleText: 'text-emerald-950 dark:text-emerald-50',
    bubbleBorder: 'border-emerald-500 dark:border-emerald-600',
    accentHex: '#059669',
    toneTemplates: {
      sarcastic: [
        'مادام لا يوجد سحر للواجبات، سأصرخ حتى تنجز «{item}»!! هياااا!!',
        '1000 تمرين ضغط عقاباً على تأجيل «{item}»! لنبدأ بها الآن!!',
      ],
      energetic: [
        'لا تستسلم أبداً!! أكمل «{item}» الآن وسأهتف لك بأعلى صوتي!!',
        'سحري الوحيد هو عدم الاستسلام!! لنحطم عقبة «{item}» معاً اليوم!',
      ],
      calm: [
        'خطوة ثابتة وصادقة نحو «{item}» أفضل من ألف أمنية.',
        'أنا هنا أشجعك بهدوء هذه المرة: راجع «{item}» على مهلك.',
      ],
      brief: [
        'لا تستسلم: «{item}»!!',
        'تدريب الآن: «{item}»!',
      ],
    },
    transformedToneTemplates: {
      sarcastic: [
        'اتحاد ليبي مُفعّل!! هل تظن أن عقبة «{item}» ستصمد أمام سيف مضاد السحر؟! تحرّك!!',
        'أستا × ليبي: «كل هذا التأجيل لأجل «{item}»؟! سنقطع الكسل بضربة واحدة!!»',
      ],
      energetic: [
        'ذروة اندماج الشيطان!! سأدفعك الآن لتحطيم مهمة «{item}» ولن نستسلم أبداً!!',
        'بأجنحة مضاد السحر وسيفنا الأسود: لننهِ «{item}» في ثوانٍ!!',
      ],
      calm: [
        'قوة الاندماج تحت سيطرتك بالكامل: ركّز بهدوء وأنهِ «{item}».',
        'أستا وليبي بانتظارك: خطوة مركزة وتنتهي من «{item}».',
      ],
      brief: [
        'اندماج ليبي: أنجز «{item}»!!',
        'اقطع التسويف: «{item}»!',
      ],
    },
    multiTapQuotes: [
      'آآآه!! تعثرتُ وسقطتُ لكن سأنهض بالاندماج الشيطاني!! أنهِ ملاحظتك فوراً!!',
      'صرخة تدريب مضاعفة!! توقف عن نقر عصابة رأسي وانهِ مهمتك!!',
    ],
    postponeQuotes: [
      'حسناً! نقلنا تدريب «{item}» إلى {period} — ومع اندماج ليبي لن نستسلم أبداً!!',
      'سنشحذ السيف حتى {period} ونقطع مهمة «{item}» بضربة واحدة!!',
    ],
    runawayQuote: 'اندفاعة سريعة بأجنحة مضاد السحر للجهة الأخرى!! لا تنسَ مهمتك!!',
    celebrateQuote: 'مدهش!! انتصار ساحق لاتحاد أستا وليبي!! تستحق ألف نجمة!!',
    signatureMoveTitle: 'اندماج ليبي — قاطع مضاد السحر ⚔️',
    signatureQuote: 'اندماج الشيطان ليبي مُفعّل!! هيا اقطع التسويف وأنهِ «{item}» الآن!!',
    poseCatalog: {
      idle: 'وقفة السيف القتالية أو التحليق بجناح ليبي',
      remind: 'اندماج ليبي والاندفاع في العمق 3D',
      tap: 'رفع السيف وصرخة عزيمة مشجعة',
      multiTap: 'سقوط طريف ثم نهوض سريع بالاندماج',
      drag: 'ميلان هجومي حاد نحو اتجاه الحركة 3D',
      celebrate: 'تأرجح السيف الأسود مع شرار القرمزي',
    },
  },
];

export const INITIAL_TASKS: DayTask[] = [
  {
    id: 'task-1',
    title: 'مراجعة ملخص معمارية MVVM و Room محلياً',
    period: 'morning',
    completed: true,
    reminderTime: '09:30',
    createdAt: Date.now() - 3600 * 1000 * 5,
  },
  {
    id: 'task-2',
    title: 'حفظ 3 كلمات جديدة في مفكرة التعلّم السريعة',
    period: 'morning',
    completed: false,
    reminderTime: '11:00',
    createdAt: Date.now() - 3600 * 1000 * 4,
  },
  {
    id: 'task-3',
    title: 'تجربة تحوّلات Gear 5 وسوكونا ودمج ليبي مع الحركة 3D',
    period: 'afternoon',
    completed: false,
    reminderTime: '15:30',
    createdAt: Date.now() - 3600 * 1000 * 3,
  },
  {
    id: 'task-4',
    title: 'قراءة هادئة لمدة 15 دقيقة قبل النوم',
    period: 'evening',
    completed: false,
    reminderTime: '21:00',
    createdAt: Date.now() - 3600 * 1000 * 2,
  },
];

export const INITIAL_NOTES: QuickNote[] = [
  {
    id: 'note-1',
    content: 'Room Persistence Library',
    detail: 'قاعدة بيانات SQLite محلية تتحقق من الاستعلامات وقت الترجمة وتعمل 100% دون إنترنت.',
    category: 'learning',
    reviewedCount: 2,
    createdAt: Date.now() - 86400 * 1000,
  },
  {
    id: 'note-2',
    content: 'Serendipity — مصادفة سعيدة',
    detail: 'اكتشاف أمر جميل أو مفيد بالصدفة أثناء البحث عن شيء آخر.',
    category: 'word',
    reviewedCount: 1,
    createdAt: Date.now() - 43200 * 1000,
  },
  {
    id: 'note-3',
    content: 'مراقبة التحوّل والحركة 3D أثناء التنقل',
    detail: 'دوران Yaw/Pitch/Roll وميلان نحو اتجاه السحب مع تغيير العمق والظل فوق التطبيقات.',
    category: 'idea',
    reviewedCount: 0,
    createdAt: Date.now() - 7200 * 1000,
  },
];

export const DEFAULT_MASCOT_SETTINGS: MascotSettings = {
  activePackId: 'jjk-chibi',
  transformed: false,
  tone: 'sarcastic',
  sizePx: 84,
  opacity: 0.96,
  visible: true,
  minimized: false,
  quietNotifications: true,
  autoRoam: true,
  soundEnabled: true,
  soundVolume: 0.78,
  posX: 28,
  posY: 160,
};
