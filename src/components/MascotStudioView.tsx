import React, { useRef, useState } from 'react';
import {
  Check,
  Code2,
  Flame,
  ImagePlus,
  MessageCircle,
  MoveHorizontal,
  Search,
  Sparkles,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { CharacterPack, DialogueTone, MascotSettings } from '../types/daymate';
import { getEffectivePackIdentity } from '../utils/dialogueEngine';
import { TransparentSpriteImg } from './TransparentSpriteImg';

interface MascotStudioViewProps {
  packs: CharacterPack[];
  settings: MascotSettings;
  onSelectPack: (packId: string) => void;
  onToggleTransform: () => void;
  onUpdateSettings: (patch: Partial<MascotSettings>) => void;
  onTriggerTestSpeech: (source?: 'note' | 'task') => void;
  onTriggerSignatureDemo: () => void;
  onTriggerMultiTapDemo: () => void;
  onTriggerRunawayDemo: () => void;
  onTriggerCelebrateDemo: () => void;
  onAddCustomPack: (pack: CharacterPack) => void;
  onDeleteCustomPack: (packId: string) => void;
}

const TONE_OPTIONS: { id: DialogueTone; label: string; desc: string }[] = [
  { id: 'sarcastic', label: 'طريف ساخر', desc: 'دعابات أنمي مضحكة وتحديات لطيفة' },
  { id: 'energetic', label: 'حماسي', desc: 'صيحات تشجيعية وطاقة عالية للإنجاز' },
  { id: 'calm', label: 'هادئ', desc: 'تذكير لطيف ومريح دون أي إزعاج' },
  { id: 'brief', label: 'مختصر', desc: 'سطر واحد سريع في أقل كلمات' },
];

export const MascotStudioView: React.FC<MascotStudioViewProps> = ({
  packs,
  settings,
  onSelectPack,
  onToggleTransform,
  onUpdateSettings,
  onTriggerTestSpeech,
  onTriggerSignatureDemo,
  onTriggerMultiTapDemo,
  onTriggerRunawayDemo,
  onTriggerCelebrateDemo,
  onAddCustomPack,
  onDeleteCustomPack,
}) => {
  const activePack = packs.find((p) => p.id === settings.activePackId) || packs[0];
  const activeIdentity = getEffectivePackIdentity(activePack, settings.transformed);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [customPhrase, setCustomPhrase] = useState('');
  const [customAvatarData, setCustomAvatarData] = useState('');
  const [customBubbleStyle, setCustomBubbleStyle] = useState<'amber' | 'slate' | 'emerald'>('amber');
  const [showPackJson, setShowPackJson] = useState(false);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const styleMap = {
      amber: {
        bubbleBg: 'bg-amber-50 dark:bg-amber-950/95',
        bubbleText: 'text-amber-950 dark:text-amber-50',
        bubbleBorder: 'border-amber-400 dark:border-amber-700',
        accentHex: '#DC2626',
      },
      slate: {
        bubbleBg: 'bg-slate-900 dark:bg-slate-800',
        bubbleText: 'text-slate-50',
        bubbleBorder: 'border-sky-400 dark:border-sky-500',
        accentHex: '#0284C7',
      },
      emerald: {
        bubbleBg: 'bg-emerald-50 dark:bg-emerald-950/95',
        bubbleText: 'text-emerald-950 dark:text-emerald-50',
        bubbleBorder: 'border-emerald-500 dark:border-emerald-600',
        accentHex: '#059669',
      },
    }[customBubbleStyle];

    const phrase = customPhrase.trim() || 'لا تنسَ «{item}» — أنا أراقبك بابتسامة تشيبي!';
    const newPack: CharacterPack = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      roleTitle: customRole.trim() || 'شخصية تشيبي مخصصة',
      worldLabel: 'حزمة محلية مستوردة',
      archetype: 'custom',
      description: 'حزمة شخصية محلية مستوردة بإعدادات فقاعة وحوار مستقلة.',
      avatarUrl: customAvatarData || packs[0].avatarUrl,
      ...styleMap,
      isCustom: true,
      toneTemplates: {
        sarcastic: [phrase],
        energetic: [`هيا بنا!! ${phrase}`],
        calm: [`تذكير لطيف: ${phrase}`],
        brief: ['تذكير: «{item}».'],
      },
      multiTapQuotes: ['توقف عن النقر السريع على رأسي! هيا أنجز ملاحظتك الآن!'],
      postponeQuotes: ['تم تأجيل «{item}» إلى {period} — سأذكرك بها في موعدها!'],
      runawayQuote: 'هربت إلى الطرف الآخر! لن تمسك بي قبل أن تنهي مهمتك!',
      celebrateQuote: 'ممتاز!! إنجاز رائع يستحق الاحتفال بالنجوم!',
      signatureMoveTitle: 'دوران النجوم الخاص ✨',
      signatureQuote: 'حركتي الخاصة!! لننجز «{item}» بأفضل طاقة الآن!',
      poseCatalog: {
        idle: 'تمايل لطيف في الشاشة',
        remind: 'دوران النجوم الخاص',
        tap: 'قفزة تذكير خفيفة',
        multiTap: 'اهتزاز كوميدي عند النقر السريع',
        drag: 'تأرجح مرن أثناء السحب',
        celebrate: 'احتفال بالنجوم والقلوب',
      },
    };

    onAddCustomPack(newPack);
    onSelectPack(newPack.id);
    setCustomName('');
    setCustomRole('');
    setCustomPhrase('');
    setCustomAvatarData('');
  };

  const getCardBgClass = (pack: CharacterPack) => {
    if (pack.archetype === 'onepiece') {
      return 'bg-amber-50/90 border-amber-200/80 dark:bg-amber-950/25 dark:border-amber-900/50';
    }
    if (pack.archetype === 'jjk') {
      return 'bg-indigo-50/90 border-indigo-200/80 dark:bg-indigo-950/25 dark:border-indigo-900/50';
    }
    return 'bg-stone-100/90 border-stone-200/90 dark:bg-stone-900/80 dark:border-stone-800';
  };

  const packConfigPreview = JSON.stringify(
    {
      id: activePack.id,
      name: activePack.name,
      worldLabel: activePack.worldLabel,
      accentHex: activePack.accentHex,
      avatarFileName: activePack.isCustom ? 'local_imported_chibi.png' : `${activePack.id}.jpg`,
      toneTemplates: activePack.toneTemplates,
      multiTapQuotes: activePack.multiTapQuotes,
      runawayQuote: activePack.runawayQuote,
    },
    null,
    2
  );

  return (
    <div className="space-y-8">
      {/* Centered Clean Header + Floating Overlay & Transformation Switches */}
      <section className="flex flex-col items-center text-center">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
          شخصيات الأنمي 3D والتحوّلات الخاصة
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              تفعيل الشخصية العائمة فوق التطبيقات
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.visible}
              aria-label="تفعيل الشخصية العائمة فوق التطبيقات"
              onClick={() => onUpdateSettings({ visible: !settings.visible })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.visible ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.visible ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              إشعارات هادئة مصغّرة (بدون إزعاج)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.quietNotifications}
              aria-label="إشعارات هادئة مصغّرة"
              onClick={() =>
                onUpdateSettings({ quietNotifications: !settings.quietNotifications })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.quietNotifications ? 'bg-teal-700' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.quietNotifications ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>

          <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              تحرك وتجول تلقائي في الشاشة
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoRoam}
              aria-label="تحرك وتجول تلقائي في الشاشة"
              onClick={() => onUpdateSettings({ autoRoam: !settings.autoRoam })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.autoRoam ? 'bg-teal-700' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.autoRoam ? '-translate-x-1' : '-translate-x-6'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 3-Card 3D Chibi Showcase Grid */}
      <section className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {packs.map((pack) => {
            const isActive = pack.id === settings.activePackId;
            return (
              <div
                key={pack.id}
                onClick={() => {
                  onSelectPack(pack.id);
                  onUpdateSettings({ visible: true });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPack(pack.id);
                    onUpdateSettings({ visible: true });
                  }
                }}
                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white p-4 text-center transition-all dark:bg-slate-900 ${
                  isActive
                    ? 'border-teal-700 ring-2 ring-teal-700/20 dark:border-teal-400 dark:ring-teal-400/20'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div
                  className={`relative flex aspect-[4/3] items-end justify-center gap-2 overflow-visible rounded-2xl border px-3 py-4 ${getCardBgClass(
                    pack
                  )}`}
                >
                  <div className="flex h-full flex-1 flex-col items-center justify-end">
                    <TransparentSpriteImg
                      src={pack.avatarUrl}
                      alt={pack.name}
                      className="h-full max-h-48 w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.22)] transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  {pack.transformedAvatarUrl && (
                    <div className="flex h-full flex-1 flex-col items-center justify-end">
                      <TransparentSpriteImg
                        src={pack.transformedAvatarUrl}
                        alt={pack.transformedName || pack.name}
                        className="h-full max-h-48 w-full object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.26)] transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  {isActive && (
                    <span className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                      <Check className="h-4 w-4" />
                    </span>
                  )}

                  {pack.isCustom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomPack(pack.id);
                      }}
                      aria-label="حذف الحزمة"
                      className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 hover:text-rose-600 dark:bg-slate-900/90"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 px-1 pb-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {pack.name}
                    {pack.transformedName ? ` ↔ ${pack.transformedName}` : ''}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {pack.roleTitle} · {pack.worldLabel}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {pack.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    التحوّل الخاص: {pack.signatureMoveTitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Size (Full-Body Compact 60px-128px) & Opacity Sliders */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <label htmlFor="mascot-size" className="font-bold text-slate-800 dark:text-slate-200">
                  الحجم (كامل الجسم بأبعاد الأنمي)
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {settings.sizePx}px
                </span>
              </div>
              <input
                id="mascot-size"
                type="range"
                min={56}
                max={136}
                step={2}
                value={settings.sizePx}
                onChange={(e) =>
                  onUpdateSettings({ sizePx: Number(e.target.value), minimized: false })
                }
                className="w-full accent-slate-800 dark:accent-teal-400"
              />
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {[
                  { px: 68, label: 'مدمج صغير' },
                  { px: 84, label: 'متوازن (افتراضي)' },
                  { px: 110, label: 'بارز' },
                ].map((preset) => (
                  <button
                    key={preset.px}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ sizePx: preset.px, minimized: false, visible: true })
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      settings.sizePx === preset.px && !settings.minimized
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {preset.label} ({preset.px}px)
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <label htmlFor="mascot-opacity" className="font-bold text-slate-800 dark:text-slate-200">
                    الشفافية
                  </label>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {Math.round(settings.opacity * 100)}%
                  </span>
                </div>
                <input
                  id="mascot-opacity"
                  type="range"
                  min={0.35}
                  max={1}
                  step={0.05}
                  value={settings.opacity}
                  onChange={(e) => onUpdateSettings({ opacity: Number(e.target.value) })}
                  className="w-full accent-slate-800 dark:accent-teal-400"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                      aria-label={settings.soundEnabled ? 'كتم المؤثرات والأصوات' : 'تفعيل المؤثرات والأصوات'}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                        settings.soundEnabled
                          ? 'border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300'
                          : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {settings.soundEnabled ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <label htmlFor="mascot-volume" className="font-bold text-slate-800 dark:text-slate-200">
                      الأصوات والمؤثرات المتزامنة (أوفلاين)
                    </label>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {settings.soundEnabled ? `${Math.round(settings.soundVolume * 100)}%` : 'مكتوم'}
                  </span>
                </div>
                <input
                  id="mascot-volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  disabled={!settings.soundEnabled}
                  value={settings.soundVolume}
                  onChange={(e) =>
                    onUpdateSettings({ soundVolume: Number(e.target.value), soundEnabled: true })
                  }
                  className="w-full accent-teal-700 disabled:opacity-40 dark:accent-teal-400"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Screen 3 Style Interactive Overlay Simulator & Funny Reactions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              معاينة الظهور فوق التطبيقات الأخرى
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              اسحب الشخصية لأسفل الشاشة للإخفاء المؤقت
            </span>
          </div>

          {/* Simulated External Browser / App Surface matching Screen 3 */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              <Search className="h-4 w-4" />
              <span>محاكاة شاشة متصفح أو تطبيق خارجي...</span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                className={`max-w-xs rounded-2xl border-2 p-3.5 shadow-sm ${activeIdentity.bubbleBg} ${activeIdentity.bubbleText} ${activeIdentity.bubbleBorder}`}
              >
                <p className="text-xs font-bold">{activeIdentity.displayName}</p>
                <p className="mt-1 text-xs leading-relaxed">
                  {activeIdentity.toneTemplates[settings.tone][0].replace(
                    '{item}',
                    'حل تمرين برمجي'
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <TransparentSpriteImg
                  src={activeIdentity.avatarUrl}
                  alt={activeIdentity.displayName}
                  className="h-28 w-20 object-contain drop-shadow-[0_8px_12px_rgba(15,23,42,0.28)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onTriggerSignatureDemo}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            >
              <Zap className="h-4 w-4" />
              <span>{activePack.transformationLabel || 'حركة التحوّل الخاصة'}</span>
            </button>

            {activePack.transformedAvatarUrl && (
              <button
                type="button"
                onClick={onToggleTransform}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <Flame className="h-4 w-4 text-rose-500" />
                <span>
                  {activeIdentity.isTransformed ? 'العودة للحالة العادية' : 'تبديل الهيئة / الاندماج'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onTriggerMultiTapDemo}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>نقر متكرر (رد فعل 3D)</span>
            </button>

            <button
              type="button"
              onClick={onTriggerRunawayDemo}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <MoveHorizontal className="h-4 w-4 text-sky-600" />
              <span>انتقال 3D للطرف الآخر</span>
            </button>

            <button
              type="button"
              onClick={() => onTriggerTestSpeech()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <MessageCircle className="h-4 w-4 text-teal-600" />
              <span>تذكير فوري بملاحظة</span>
            </button>

            <button
              type="button"
              onClick={onTriggerCelebrateDemo}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <Star className="h-4 w-4 text-amber-500" />
              <span>احتفال بالنجوم</span>
            </button>
          </div>

          {activePack.poseCatalog && (
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                مكتبة وضعيات {activePack.name}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <span>الخمول: {activePack.poseCatalog.idle}</span>
                <span>التذكير: {activePack.poseCatalog.remind}</span>
                <span>النقر المفرد: {activePack.poseCatalog.tap}</span>
                <span>النقر المتكرر: {activePack.poseCatalog.multiTap}</span>
                <span>السحب: {activePack.poseCatalog.drag}</span>
                <span>الإنجاز: {activePack.poseCatalog.celebrate}</span>
              </div>
            </div>
          )}
        </div>

        {/* Tone + Custom Chibi Importer */}
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                نبرة التعليق
              </h2>
              <button
                type="button"
                onClick={() => setShowPackJson((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{showPackJson ? 'إخفاء JSON' : 'إعدادات الحزمة JSON'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {TONE_OPTIONS.map((t) => {
                const selected = settings.tone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdateSettings({ tone: t.id })}
                    className={`rounded-xl border p-3 text-right transition-colors ${
                      selected
                        ? 'border-teal-700 bg-teal-50/60 dark:border-teal-500 dark:bg-teal-950/30'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{t.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {showPackJson && (
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 text-slate-100 dark:border-slate-800">
              <pre dir="ltr" className="max-h-48 overflow-auto font-mono text-xs text-teal-300">
                {packConfigPreview}
              </pre>
            </div>
          )}

          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Sparkles className="h-4 w-4 text-teal-700 dark:text-teal-400" />
              <span>استيراد صورة وإضافة شخصية إضافية محلياً</span>
            </h3>

            <form onSubmit={handleCreatePack} className="space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-teal-600 dark:border-slate-700 dark:bg-slate-950"
                >
                  {customAvatarData ? (
                    <img
                      src={customAvatarData}
                      alt="معاينة الصورة"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-5 w-5" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="الاسم (مثال: تشوبر)"
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="الوصف القصير"
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <input
                type="text"
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="جملة التعليق (استخدم {item} لإدراج الملاحظة)"
                className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  {(
                    [
                      { id: 'amber', label: 'دافئ' },
                      { id: 'slate', label: 'داكن' },
                      { id: 'emerald', label: 'زمردي' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setCustomBubbleStyle(st.id)}
                      className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ${
                        customBubbleStyle === st.id
                          ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>حفظ وتفعيل</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
