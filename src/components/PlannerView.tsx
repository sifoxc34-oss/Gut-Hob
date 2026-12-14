import React, { useState } from 'react';
import {
  AlarmClock,
  Check,
  Clock,
  Flame,
  Focus,
  Moon,
  MoveRight,
  Plus,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  X,
} from 'lucide-react';
import { CharacterPack, DayTask, NoteCategory, QuickNote, TimePeriod } from '../types/daymate';
import {
  getCurrentTimePeriod,
  getEffectivePackIdentity,
  getPeriodArabicLabel,
} from '../utils/dialogueEngine';
import { TransparentSpriteImg } from './TransparentSpriteImg';

interface PlannerViewProps {
  tasks: DayTask[];
  notes: QuickNote[];
  activePack: CharacterPack;
  transformed: boolean;
  onToggleTransform: () => void;
  onTapHeaderMascot: () => void;
  onAddTask: (title: string, period: TimePeriod, reminderTime?: string) => void;
  onToggleTask: (taskId: string) => void;
  onMoveTaskPeriod: (taskId: string, nextPeriod: TimePeriod) => void;
  onDeleteTask: (taskId: string) => void;
  onAdaptSchedule: () => { shiftedCount: number; targetLabel: string };
  onStartFocus: (task: DayTask) => void;
  onTriggerTaskReminder: (task: DayTask) => void;
  onQuickAddNote: (content: string, detail: string, category: NoteCategory) => void;
}

const PERIOD_STYLES: {
  id: TimePeriod;
  label: string;
  windowHint: string;
  containerClass: string;
  iconColorClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'morning',
    label: 'الصباح',
    windowHint: 'بداية اليوم المرنة',
    containerClass:
      'border-amber-200/80 bg-amber-50/85 dark:border-amber-900/50 dark:bg-amber-950/20',
    iconColorClass: 'text-amber-500',
    Icon: Sun,
  },
  {
    id: 'afternoon',
    label: 'بعد الظهر',
    windowHint: 'منتصف اليوم وما بعد الأشغال',
    containerClass:
      'border-orange-200/80 bg-orange-50/85 dark:border-orange-900/50 dark:bg-orange-950/20',
    iconColorClass: 'text-orange-500',
    Icon: Sunset,
  },
  {
    id: 'evening',
    label: 'المساء',
    windowHint: 'ختام هادئ ومراجعة خفيفة',
    containerClass:
      'border-indigo-200/80 bg-indigo-50/85 dark:border-indigo-900/50 dark:bg-indigo-950/20',
    iconColorClass: 'text-indigo-500 dark:text-indigo-400',
    Icon: Moon,
  },
];

export const PlannerView: React.FC<PlannerViewProps> = ({
  tasks,
  notes,
  activePack,
  transformed,
  onToggleTransform,
  onTapHeaderMascot,
  onAddTask,
  onToggleTask,
  onMoveTaskPeriod,
  onDeleteTask,
  onAdaptSchedule,
  onStartFocus,
  onTriggerTaskReminder,
  onQuickAddNote,
}) => {
  const identity = getEffectivePackIdentity(activePack, transformed);
  const [composerOpen, setComposerOpen] = useState(false);
  const [captureMode, setCaptureMode] = useState<'task' | 'note'>('task');
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState<TimePeriod>(() => getCurrentTimePeriod());
  const [reminderTime, setReminderTime] = useState('');
  const [noteDetail, setNoteDetail] = useState('');
  const [noteCategory, setNoteCategory] = useState<NoteCategory>('word');
  const [adaptFeedback, setAdaptFeedback] = useState<string | null>(null);
  const taskSwipeRef = React.useRef<{ id: string; x: number; y: number } | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;
  const currentPeriod = getCurrentTimePeriod();
  const pendingTasks = tasks.filter((t) => !t.completed);
  const nextReminderTask =
    pendingTasks.find((t) => t.period === currentPeriod) || pendingTasks[0] || null;
  const nextReminderNote = notes[0] || null;

  const formattedDate = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (captureMode === 'task') {
      onAddTask(title.trim(), period, reminderTime || undefined);
      setTitle('');
      setReminderTime('');
      setComposerOpen(false);
    } else {
      onQuickAddNote(title.trim(), noteDetail.trim(), noteCategory);
      setTitle('');
      setNoteDetail('');
      setComposerOpen(false);
    }
  };

  const handleAdaptClick = () => {
    const res = onAdaptSchedule();
    if (res.shiftedCount > 0) {
      setAdaptFeedback(
        `تم ترحيل ${res.shiftedCount} مهام غير منجزة بمرونة إلى فترة ${res.targetLabel}.`
      );
    } else {
      setAdaptFeedback('جدولك متوازن حالياً؛ لا توجد مهام متأخرة تحتاج للترحيل.');
    }
    window.setTimeout(() => setAdaptFeedback(null), 4000);
  };

  const inAppReminderText = nextReminderTask
    ? `${identity.displayName} يذكّرك بمهمة ${getPeriodArabicLabel(nextReminderTask.period)}: «${nextReminderTask.title}»`
    : nextReminderNote
    ? `${identity.displayName} يذكّرك بمراجعة ملاحظتك: «${nextReminderNote.content}»`
    : `${identity.displayName}: كل مهامك الحالية منجزة! استمتع بيومك أو أضف ملاحظة سريعة.`;

  return (
    <div className="relative space-y-6">
      {/* Today Header: Title + Date on right, Backgroundless Full-Body 3D Anime Figure on left */}
      <section className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            رفيق اليوم
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formattedDate} · {completedCount} من {tasks.length} منجزة · {notes.length} ملاحظات للمراجعة
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAdaptClick}
            className="hidden sm:inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <MoveRight className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <span>تأخرت أشغالي — كيّف الجدول</span>
          </button>

          <button
            type="button"
            onClick={onTapHeaderMascot}
            title={`اضغط لتذكير ${identity.displayName}`}
            aria-label={`اضغط لتذكير ${identity.displayName}`}
            className="h-16 w-12 shrink-0 overflow-visible bg-transparent transition-transform hover:scale-105 active:scale-95"
          >
            <TransparentSpriteImg
              src={identity.avatarUrl}
              alt={identity.displayName}
              className="h-full w-full object-contain drop-shadow-sm"
            />
          </button>
        </div>
      </section>

      {/* In-App Reminder-First Companion Strip */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={onTapHeaderMascot}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-right"
        >
          <div className="h-16 w-12 shrink-0 overflow-visible bg-transparent">
            <TransparentSpriteImg
              src={identity.avatarUrl}
              alt={identity.displayName}
              className="h-full w-full object-contain drop-shadow-[0_4px_8px_rgba(15,23,42,0.22)]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              تذكير {identity.displayName} · فترة {getPeriodArabicLabel(currentPeriod)}
            </p>
            <p className="mt-0.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
              {inAppReminderText}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {activePack.transformedAvatarUrl && (
            <button
              type="button"
              onClick={onToggleTransform}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                identity.isTransformed
                  ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>
                {identity.isTransformed
                  ? 'الحالة العادية'
                  : activePack.transformationLabel || 'تحوّل'}
              </span>
            </button>
          )}
          {nextReminderTask && (
            <>
              <button
                type="button"
                onClick={() => onToggleTask(nextReminderTask.id)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                <span>إنجاز</span>
              </button>
              <button
                type="button"
                onClick={() => onStartFocus(nextReminderTask)}
                className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 whitespace-nowrap"
              >
                <Focus className="h-3.5 w-3.5" />
                <span>وضع التركيز</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Mobile Adapt Button */}
      <div className="flex items-center justify-between gap-2 sm:hidden">
        <button
          type="button"
          onClick={handleAdaptClick}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <MoveRight className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          <span>تأخرت أشغالي — كيّف الجدول</span>
        </button>
      </div>

      {adaptFeedback && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-200">
          {adaptFeedback}
        </div>
      )}

      {/* Quick Inline Composer */}
      {composerOpen && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setCaptureMode('task')}
                className={`min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  captureMode === 'task'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                إضافة مهمة مرنة
              </button>
              <button
                type="button"
                onClick={() => setCaptureMode('note')}
                className={`min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  captureMode === 'note'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                بطاقة تعلّم أو كلمة سريعة
              </button>
            </div>

            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="إغلاق نموذج الإضافة"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  captureMode === 'task'
                    ? 'اكتب المهمة (مثال: حل تمرين برمجي)...'
                    : 'اكتب كلمة جديدة، معلومة، أو فكرة سريعة...'
                }
                className="min-h-[46px] flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              {captureMode === 'task' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {PERIOD_STYLES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPeriod(p.id)}
                        className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          period === p.id
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    <Clock className="h-3.5 w-3.5" />
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      aria-label="وقت التذكير الاختياري"
                      className="bg-transparent font-mono text-xs focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        { id: 'word', label: 'كلمة' },
                        { id: 'learning', label: 'تعلّم' },
                        { id: 'idea', label: 'فكرة' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setNoteCategory(cat.id)}
                        className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          noteCategory === cat.id
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>حفظ</span>
                  </button>
                </div>
              )}
            </div>

            {captureMode === 'note' && (
              <input
                type="text"
                value={noteDetail}
                onChange={(e) => setNoteDetail(e.target.value)}
                placeholder="شرح مختصر أو معنى (اختياري)..."
                className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            )}
          </form>
        </section>
      )}

      {/* Three Pastel-Tinted Period Blocks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PERIOD_STYLES.map(({ id, label, windowHint, containerClass, iconColorClass, Icon }) => {
          const periodTasks = tasks.filter((t) => t.period === id);

          return (
            <div
              key={id}
              className={`flex flex-col rounded-3xl border p-5 ${containerClass}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-5 w-5 ${iconColorClass}`} />
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {label}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{windowHint}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPeriod(id);
                    setCaptureMode('task');
                    setComposerOpen(true);
                  }}
                  aria-label={`إضافة مهمة في ${label}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-slate-700 hover:bg-white dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {periodTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-white/60 py-10 text-center dark:bg-slate-900/40">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    لا توجد مهام في فترة {label}.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {periodTasks.map((task) => {
                    const nextPeriod: TimePeriod =
                      id === 'morning' ? 'afternoon' : id === 'afternoon' ? 'evening' : 'morning';
                    const nextLabel = getPeriodArabicLabel(nextPeriod);

                    return (
                      <div
                        key={task.id}
                        onTouchStart={(e) => {
                          const t = e.touches[0];
                          taskSwipeRef.current = { id: task.id, x: t.clientX, y: t.clientY };
                        }}
                        onTouchEnd={(e) => {
                          if (!taskSwipeRef.current || taskSwipeRef.current.id !== task.id) return;
                          const t = e.changedTouches[0];
                          const dx = t.clientX - taskSwipeRef.current.x;
                          const dy = t.clientY - taskSwipeRef.current.y;
                          taskSwipeRef.current = null;
                          if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
                          e.stopPropagation();
                          if (dx > 0) {
                            onToggleTask(task.id);
                          } else {
                            onMoveTaskPeriod(task.id, nextPeriod);
                          }
                        }}
                        className="group rounded-2xl bg-white px-4 py-3.5 shadow-xs transition-transform active:scale-[0.99] dark:bg-slate-900"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            {task.completed ? (
                              <span
                                aria-hidden="true"
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            ) : task.reminderTime ? (
                              <button
                                type="button"
                                onClick={() => onTriggerTaskReminder(task)}
                                title={`تذكير ${task.reminderTime} — اضغط لسماع ${activePack.name}`}
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              >
                                <AlarmClock className="h-4 w-4" />
                              </button>
                            ) : null}

                            <span
                              className={`text-sm font-medium leading-snug ${
                                task.completed
                                  ? 'text-slate-400 line-through dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {task.title}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            aria-label={task.completed ? 'إلغاء الإنجاز' : 'إتمام المهمة'}
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                              task.completed
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 bg-white hover:border-teal-600 dark:border-slate-600 dark:bg-slate-950'
                            }`}
                          >
                            {task.completed && <Check className="h-3.5 w-3.5" />}
                          </button>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          {task.reminderTime && (
                            <span className="font-mono tabular-nums">{task.reminderTime}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => onStartFocus(task)}
                            className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400"
                          >
                            <Focus className="h-3.5 w-3.5" />
                            <span>تركيز</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onTriggerTaskReminder(task)}
                            className="hover:text-slate-800 dark:hover:text-slate-200"
                          >
                            تذكير التشيبي
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveTaskPeriod(task.id, nextPeriod)}
                            className="hover:text-slate-800 dark:hover:text-slate-200"
                          >
                            تأجيل إلى {nextLabel}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task.id)}
                            aria-label="حذف المهمة"
                            className="mr-auto text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Clean Floating '+' Quick Add Button */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => setComposerOpen((o) => !o)}
          aria-label="إضافة مهمة أو ملاحظة سريعة"
          className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-800 shadow-md transition-transform hover:scale-105 hover:bg-slate-200 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
