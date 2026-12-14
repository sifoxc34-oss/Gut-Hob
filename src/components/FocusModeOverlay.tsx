import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import { DayTask } from '../types/daymate';

interface FocusModeOverlayProps {
  task: DayTask;
  onComplete: (taskId: string) => void;
  onClose: () => void;
}

const PRESET_MINUTES = [10, 15, 25];

export const FocusModeOverlay: React.FC<FocusModeOverlayProps> = ({
  task,
  onComplete,
  onClose,
}) => {
  const [selectedMinutes, setSelectedMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleSelectDuration = (mins: number) => {
    setRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 px-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="w-full max-w-xl">
        <div className="mb-12 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            وضع التركيز والهدوء · مهمة واحدة فقط
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <X className="h-4 w-4" />
            <span>خروج</span>
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
          <h2 className="text-balance text-2xl font-bold leading-snug sm:text-3xl">
            {task.title}
          </h2>

          <div className="my-10 font-mono text-6xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50 sm:text-7xl">
            {mins}:{secs}
          </div>

          <div className="mb-8 flex items-center justify-center gap-2">
            {PRESET_MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleSelectDuration(m)}
                className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedMinutes === m
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {m} دقيقة
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{running ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(selectedMinutes * 60);
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة ضبط</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onComplete(task.id);
                onClose();
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4" />
              <span>أنجزتها</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
