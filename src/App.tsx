import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Code2,
  Download,
  Eye,
  EyeOff,
  Ghost,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BUILTIN_CHARACTER_PACKS,
  DEFAULT_MASCOT_SETTINGS,
  INITIAL_NOTES,
  INITIAL_TASKS,
} from './data/defaultData';
import {
  CharacterPack,
  DayMateBackup,
  DayTask,
  MascotSettings,
  NoteCategory,
  QuickNote,
  TimePeriod,
} from './types/daymate';
import {
  GeneratedSpeech,
  generateCelebrateReaction,
  generateMultiTapReaction,
  generateOfflineSpeech,
  generatePostponeReaction,
  generateRunawayReaction,
  generateSignatureMoveSpeech,
} from './utils/dialogueEngine';
import { PlannerView } from './components/PlannerView';
import { NotesReviewView } from './components/NotesReviewView';
import { MascotStudioView } from './components/MascotStudioView';
import { AndroidCodeView } from './components/AndroidCodeView';
import {
  ChibiAnimMode,
  FloatingMascotOverlay,
} from './components/FloatingMascotOverlay';
import { FocusModeOverlay } from './components/FocusModeOverlay';
import { BackupModal } from './components/BackupModal';
import { offlineAnimeAudio } from './utils/offlineAudioEngine';

type ActiveTab = 'today' | 'review' | 'mascot' | 'android';

const STORAGE_KEY = 'daymate_offline_store_v4';

interface StoredState {
  tasks: DayTask[];
  notes: QuickNote[];
  customPacks: CharacterPack[];
  mascotSettings: MascotSettings;
  darkMode: boolean;
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      return {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_TASKS,
        notes: Array.isArray(parsed.notes) ? parsed.notes : INITIAL_NOTES,
        customPacks: Array.isArray(parsed.customPacks) ? parsed.customPacks : [],
        mascotSettings: parsed.mascotSettings
          ? { ...DEFAULT_MASCOT_SETTINGS, ...parsed.mascotSettings }
          : DEFAULT_MASCOT_SETTINGS,
        darkMode: Boolean(parsed.darkMode),
      };
    }
  } catch {
    // Fall back to clean local defaults
  }
  return {
    tasks: INITIAL_TASKS,
    notes: INITIAL_NOTES,
    customPacks: [],
    mascotSettings: DEFAULT_MASCOT_SETTINGS,
    darkMode: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [tasks, setTasks] = useState<DayTask[]>(initial.tasks);
  const [notes, setNotes] = useState<QuickNote[]>(initial.notes);
  const [customPacks, setCustomPacks] = useState<CharacterPack[]>(initial.customPacks);
  const [mascotSettings, setMascotSettings] = useState<MascotSettings>(initial.mascotSettings);
  const [darkMode, setDarkMode] = useState<boolean>(initial.darkMode);

  const [speech, setSpeech] = useState<GeneratedSpeech | null>(null);
  const [animMode, setAnimMode] = useState<ChibiAnimMode>('idle');
  const [animKey, setAnimKey] = useState(0);
  const [focusTask, setFocusTask] = useState<DayTask | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);

  const speechTimerRef = useRef<number | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const firedRemindersRef = useRef<Set<string>>(new Set());

  const allPacks = useMemo(
    () => [...BUILTIN_CHARACTER_PACKS, ...customPacks],
    [customPacks]
  );

  const activePack = useMemo(
    () => allPacks.find((p) => p.id === mascotSettings.activePackId) || allPacks[0],
    [allPacks, mascotSettings.activePackId]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      const state: StoredState = {
        tasks,
        notes,
        customPacks,
        mascotSettings,
        darkMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [tasks, notes, customPacks, mascotSettings, darkMode]);

  const triggerAnimation = (mode: ChibiAnimMode, durationMs = 950) => {
    if (animTimerRef.current) {
      window.clearTimeout(animTimerRef.current);
    }
    setAnimMode(mode);
    setAnimKey((k) => k + 1);
    animTimerRef.current = window.setTimeout(() => {
      setAnimMode('idle');
    }, durationMs);
  };

  const showBubble = (generated: GeneratedSpeech) => {
    if (speechTimerRef.current) {
      window.clearTimeout(speechTimerRef.current);
    }
    setSpeech(generated);
    const hideAfterMs = mascotSettings.quietNotifications ? 4800 : 9500;
    speechTimerRef.current = window.setTimeout(() => {
      setSpeech(null);
    }, hideAfterMs);
  };

  // Smart lightweight local reminder checker
  useEffect(() => {
    const checkLocalReminders = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dateKey = now.toISOString().slice(0, 10);

      tasks.forEach((task) => {
        if (task.completed || !task.reminderTime) return;
        const key = `${dateKey}_${task.id}_${task.reminderTime}`;
        if (task.reminderTime === hhmm && !firedRemindersRef.current.has(key)) {
          firedRemindersRef.current.add(key);
          setMascotSettings((prev) => ({ ...prev, visible: true }));
          triggerAnimation('hop', 900);
          offlineAnimeAudio.playCue(
            activePack,
            'tap',
            mascotSettings.transformed,
            mascotSettings.soundEnabled,
            mascotSettings.soundVolume
          );
          const generated = generateOfflineSpeech(
            activePack,
            mascotSettings.tone,
            notes,
            tasks,
            'task',
            task.title,
            task.id,
            undefined,
            mascotSettings.transformed
          );
          showBubble(generated);
        }
      });
    };

    const interval = window.setInterval(checkLocalReminders, 20000);
    return () => window.clearInterval(interval);
  }, [tasks, notes, activePack, mascotSettings.tone, mascotSettings.transformed]);

  // Task handlers
  const handleAddTask = (title: string, period: TimePeriod, reminderTime?: string) => {
    const newTask: DayTask = {
      id: `task-${Date.now()}`,
      title,
      period,
      completed: false,
      reminderTime,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleMoveTaskPeriod = (taskId: string, nextPeriod: TimePeriod) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, period: nextPeriod } : t))
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAdaptSchedule = () => {
    const unfinishedMorning = tasks.filter((t) => !t.completed && t.period === 'morning');
    if (unfinishedMorning.length > 0) {
      setTasks((prev) =>
        prev.map((t) =>
          !t.completed && t.period === 'morning' ? { ...t, period: 'afternoon' } : t
        )
      );
      return { shiftedCount: unfinishedMorning.length, targetLabel: 'بعد الظهر' };
    }

    const unfinishedAfternoon = tasks.filter((t) => !t.completed && t.period === 'afternoon');
    if (unfinishedAfternoon.length > 0) {
      setTasks((prev) =>
        prev.map((t) =>
          !t.completed && t.period === 'afternoon' ? { ...t, period: 'evening' } : t
        )
      );
      return { shiftedCount: unfinishedAfternoon.length, targetLabel: 'المساء' };
    }

    return { shiftedCount: 0, targetLabel: '' };
  };

  // Note handlers
  const handleAddNote = (content: string, detail: string, category: NoteCategory) => {
    const newNote: QuickNote = {
      id: `note-${Date.now()}`,
      content,
      detail: detail || undefined,
      category,
      reviewedCount: 0,
      createdAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleMarkNoteReviewed = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? { ...n, reviewedCount: n.reviewedCount + 1, lastReviewedAt: Date.now() }
          : n
      )
    );
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  // Anime 3D Mascot & Dialogue handlers
  const handleTriggerSpeech = (
    preferSource?: 'note' | 'task',
    explicitItemText?: string,
    explicitTaskId?: string,
    explicitNoteId?: string
  ) => {
    setMascotSettings((prev) => ({ ...prev, visible: true }));
    triggerAnimation('hop', 750);
    offlineAnimeAudio.playCue(
      activePack,
      'tap',
      mascotSettings.transformed,
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    const generated = generateOfflineSpeech(
      activePack,
      mascotSettings.tone,
      notes,
      tasks,
      preferSource,
      explicitItemText,
      explicitTaskId,
      explicitNoteId,
      mascotSettings.transformed
    );
    showBubble(generated);
  };

  const handleMultiTap = () => {
    setMascotSettings((prev) => ({ ...prev, visible: true }));
    const isDizzy = Math.random() > 0.5;
    triggerAnimation(isDizzy ? 'dizzy' : 'angry', 900);
    offlineAnimeAudio.playCue(
      activePack,
      'multiTap',
      mascotSettings.transformed,
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    showBubble(generateMultiTapReaction(activePack, isDizzy, mascotSettings.transformed));
  };

  const handleRunawayDodge = () => {
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const size = mascotSettings.minimized ? 60 : mascotSettings.sizePx;
    const isCurrentlyLeft = mascotSettings.posX < winW / 2;
    const nextX = isCurrentlyLeft ? Math.max(24, winW - size - 28) : 28;
    setMascotSettings((prev) => ({ ...prev, visible: true, posX: nextX }));
    triggerAnimation('runaway', 800);
    offlineAnimeAudio.playCue(
      activePack,
      'dash',
      mascotSettings.transformed,
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    showBubble(generateRunawayReaction(activePack, mascotSettings.transformed));
  };

  const getSignatureAnimMode = (pack: CharacterPack): ChibiAnimMode => {
    if (pack.archetype === 'onepiece') return 'sig-onepiece';
    if (pack.archetype === 'jjk') return 'sig-jjk';
    if (pack.archetype === 'blackclover') return 'sig-asta';
    return 'sig-custom';
  };

  const handleTriggerSignatureMove = (targetPack: CharacterPack = activePack) => {
    setMascotSettings((prev) => ({
      ...prev,
      visible: true,
      transformed: Boolean(targetPack.transformedAvatarUrl),
    }));
    triggerAnimation(getSignatureAnimMode(targetPack), 1150);
    offlineAnimeAudio.playCue(
      targetPack,
      'transform',
      Boolean(targetPack.transformedAvatarUrl),
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    showBubble(generateSignatureMoveSpeech(targetPack, notes, tasks, true));
  };

  const handleToggleTransform = () => {
    const nextTransformed = !mascotSettings.transformed;
    setMascotSettings((prev) => ({
      ...prev,
      visible: true,
      transformed: nextTransformed,
    }));
    if (nextTransformed) {
      triggerAnimation(getSignatureAnimMode(activePack), 1150);
      offlineAnimeAudio.playCue(
        activePack,
        'transform',
        true,
        mascotSettings.soundEnabled,
        mascotSettings.soundVolume
      );
      showBubble(generateSignatureMoveSpeech(activePack, notes, tasks, true));
    } else {
      triggerAnimation('hop', 750);
      offlineAnimeAudio.playCue(
        activePack,
        'revert',
        false,
        mascotSettings.soundEnabled,
        mascotSettings.soundVolume
      );
      showBubble(
        generateOfflineSpeech(
          activePack,
          mascotSettings.tone,
          notes,
          tasks,
          undefined,
          undefined,
          undefined,
          undefined,
          false
        )
      );
    }
  };

  const handleCelebrate = () => {
    setMascotSettings((prev) => ({ ...prev, visible: true }));
    triggerAnimation('celebrate', 1300);
    offlineAnimeAudio.playCue(
      activePack,
      'celebrate',
      mascotSettings.transformed,
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    showBubble(generateCelebrateReaction(activePack, mascotSettings.transformed));
  };

  const handleCompleteFromBubble = (currentSpeech: GeneratedSpeech) => {
    if (currentSpeech.linkedTaskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === currentSpeech.linkedTaskId ? { ...t, completed: true } : t
        )
      );
    }
    if (currentSpeech.linkedNoteId) {
      handleMarkNoteReviewed(currentSpeech.linkedNoteId);
    }
    handleCelebrate();
  };

  const handlePostponeFromBubble = (currentSpeech: GeneratedSpeech) => {
    if (!currentSpeech.linkedTaskId) return;
    const task = tasks.find((t) => t.id === currentSpeech.linkedTaskId);
    if (!task) return;
    const nextPeriod: TimePeriod =
      task.period === 'morning'
        ? 'afternoon'
        : task.period === 'afternoon'
        ? 'evening'
        : 'morning';
    handleMoveTaskPeriod(task.id, nextPeriod);

    // Yuji automatically switches to Sukuna on postponement for comedic strict sarcasm!
    const triggerSukuna = activePack.archetype === 'jjk';
    if (triggerSukuna) {
      setMascotSettings((prev) => ({ ...prev, transformed: true }));
      triggerAnimation('sig-jjk', 1050);
    } else {
      triggerAnimation('hop', 750);
    }
    offlineAnimeAudio.playCue(
      activePack,
      'postpone',
      triggerSukuna || mascotSettings.transformed,
      mascotSettings.soundEnabled,
      mascotSettings.soundVolume
    );
    showBubble(
      generatePostponeReaction(
        activePack,
        task.title,
        nextPeriod,
        triggerSukuna || mascotSettings.transformed
      )
    );
  };

  const handleAddCustomPack = (pack: CharacterPack) => {
    setCustomPacks((prev) => [...prev, pack]);
  };

  const handleDeleteCustomPack = (packId: string) => {
    setCustomPacks((prev) => prev.filter((p) => p.id !== packId));
    if (mascotSettings.activePackId === packId) {
      setMascotSettings((prev) => ({ ...prev, activePackId: BUILTIN_CHARACTER_PACKS[0].id }));
    }
  };

  // Backup Export / Import handlers
  const handleExportJson = () => {
    const payload: DayMateBackup = {
      app: 'DayMate',
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks,
      notes,
      customPacks,
      mascotSettings,
      darkMode,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daymate_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportTxt = () => {
    const periodLabel = (p: TimePeriod) =>
      p === 'morning' ? 'الصباح' : p === 'afternoon' ? 'بعد الظهر' : 'المساء';
    const lines = [
      'رفيق اليوم — DayMate (ملخص محلي)',
      `تاريخ التصدير: ${new Date().toLocaleString('ar-EG')}`,
      '',
      '=== المهام اليومية ===',
      ...tasks.map(
        (t) => `[${t.completed ? 'تم' : 'معلق'}] (${periodLabel(t.period)}) ${t.title}`
      ),
      '',
      '=== مفكرة التعلّم والملاحظات ===',
      ...notes.map((n) => `- ${n.content}${n.detail ? ` : ${n.detail}` : ''}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daymate_notes_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (payload: DayMateBackup) => {
    setTasks(payload.tasks);
    setNotes(payload.notes);
    if (Array.isArray(payload.customPacks)) setCustomPacks(payload.customPacks);
    if (payload.mascotSettings) {
      setMascotSettings({ ...DEFAULT_MASCOT_SETTINGS, ...payload.mascotSettings });
    }
    if (typeof payload.darkMode === 'boolean') setDarkMode(payload.darkMode);
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'today', label: 'اليوم', Icon: CalendarDays },
    { id: 'mascot', label: 'الشخصيات', Icon: Ghost },
    { id: 'review', label: 'المراجعة', Icon: BookOpen },
    { id: 'android', label: 'كود أندرويد', Icon: Code2 },
  ];

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    swipeStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!swipeStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - swipeStartRef.current.x;
    const dy = t.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const order: ActiveTab[] = ['today', 'mascot', 'review', 'android'];
    const idx = order.indexOf(activeTab);
    // RTL: swiping right goes forward to next tab, swiping left goes back
    const nextIdx = dx > 0 ? Math.min(order.length - 1, idx + 1) : Math.max(0, idx - 1);
    if (nextIdx !== idx) {
      setActiveTab(order[nextIdx]);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0"
          >
            رفيق اليوم
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-teal-700 text-slate-900 dark:border-teal-400 dark:text-slate-50'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>النسخ الاحتياطي</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip */}
      <div className="border-b border-slate-200/80 bg-slate-100/60 dark:border-slate-800/80 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>تخزين محلي كامل دون حسابات</span>
            <span aria-hidden="true">·</span>
            <span>التشيبي النشط: {activePack.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {allPacks.slice(0, 4).map((pack) => {
                const selected = pack.id === activePack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setMascotSettings((prev) => ({
                        ...prev,
                        activePackId: pack.id,
                        visible: true,
                      }));
                      handleTriggerSignatureMove(pack);
                    }}
                    className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pack.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setMascotSettings((prev) => ({ ...prev, visible: !prev.visible }))
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {mascotSettings.visible ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>{mascotSettings.visible ? 'إخفاء التشيبي' : 'إظهار التشيبي'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextSound = !mascotSettings.soundEnabled;
                if (!nextSound) offlineAnimeAudio.stopAll();
                setMascotSettings((prev) => ({ ...prev, soundEnabled: nextSound }));
              }}
              aria-label={mascotSettings.soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {mascotSettings.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{mascotSettings.soundEnabled ? 'الصوت مفعّل' : 'صامت'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="تبديل الوضع الليلي والنهاري"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content with Swipe Navigation */}
      <main
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 md:pb-12 lg:px-8"
      >
        {activeTab === 'today' && (
          <PlannerView
            tasks={tasks}
            notes={notes}
            activePack={activePack}
            transformed={mascotSettings.transformed}
            onToggleTransform={handleToggleTransform}
            onTapHeaderMascot={() => handleTriggerSpeech()}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onMoveTaskPeriod={handleMoveTaskPeriod}
            onDeleteTask={handleDeleteTask}
            onAdaptSchedule={handleAdaptSchedule}
            onStartFocus={(task) => setFocusTask(task)}
            onTriggerTaskReminder={(task) =>
              handleTriggerSpeech('task', task.title, task.id)
            }
            onQuickAddNote={handleAddNote}
          />
        )}

        {activeTab === 'review' && (
          <NotesReviewView
            notes={notes}
            onAddNote={handleAddNote}
            onMarkReviewed={handleMarkNoteReviewed}
            onDeleteNote={handleDeleteNote}
            onSpeakNote={(note) =>
              handleTriggerSpeech('note', note.content, undefined, note.id)
            }
          />
        )}

        {activeTab === 'mascot' && (
          <MascotStudioView
            packs={allPacks}
            settings={{ ...mascotSettings, activePackId: activePack.id }}
            onSelectPack={(packId) => {
              setMascotSettings((prev) => ({
                ...prev,
                activePackId: packId,
                transformed: false,
              }));
              const picked = allPacks.find((p) => p.id === packId);
              if (picked) {
                triggerAnimation('hop', 800);
                showBubble(
                  generateOfflineSpeech(
                    picked,
                    mascotSettings.tone,
                    notes,
                    tasks,
                    undefined,
                    undefined,
                    undefined,
                    undefined,
                    false
                  )
                );
              }
            }}
            onToggleTransform={handleToggleTransform}
            onUpdateSettings={(patch) =>
              setMascotSettings((prev) => ({ ...prev, ...patch }))
            }
            onTriggerTestSpeech={(src) => handleTriggerSpeech(src)}
            onTriggerSignatureDemo={() => handleTriggerSignatureMove()}
            onTriggerMultiTapDemo={handleMultiTap}
            onTriggerRunawayDemo={handleRunawayDodge}
            onTriggerCelebrateDemo={handleCelebrate}
            onAddCustomPack={handleAddCustomPack}
            onDeleteCustomPack={handleDeleteCustomPack}
          />
        )}

        {activeTab === 'android' && <AndroidCodeView />}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="التنقل السفلي"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-Body 3D Anime Floating Mascot Overlay */}
      <FloatingMascotOverlay
        pack={activePack}
        settings={mascotSettings}
        speech={speech}
        animMode={animMode}
        animKey={animKey}
        onUpdatePosition={(x, y) =>
          setMascotSettings((prev) => ({ ...prev, posX: x, posY: y }))
        }
        onTapMascot={() => handleTriggerSpeech()}
        onMultiTapMascot={handleMultiTap}
        onRunawayTrigger={handleRunawayDodge}
        onTriggerSignatureMove={() => handleTriggerSignatureMove()}
        onToggleTransform={handleToggleTransform}
        onCompleteFromBubble={handleCompleteFromBubble}
        onPostponeFromBubble={handlePostponeFromBubble}
        onReadAnother={() => handleTriggerSpeech()}
        onDismissSpeech={() => setSpeech(null)}
        onToggleMinimize={() =>
          setMascotSettings((prev) => ({ ...prev, minimized: !prev.minimized }))
        }
        onHideMascot={() =>
          setMascotSettings((prev) => ({ ...prev, visible: false }))
        }
      />

      {/* Calm Focus Mode */}
      {focusTask && (
        <FocusModeOverlay
          task={focusTask}
          onComplete={handleToggleTask}
          onClose={() => setFocusTask(null)}
        />
      )}

      {/* Offline Backup Export / Import Modal */}
      <BackupModal
        isOpen={backupOpen}
        onClose={() => setBackupOpen(false)}
        onExportJson={handleExportJson}
        onExportTxt={handleExportTxt}
        onImportJson={handleImportJson}
        stats={{
          tasksCount: tasks.length,
          notesCount: notes.length,
          customPacksCount: customPacks.length,
        }}
      />
    </div>
  );
}
