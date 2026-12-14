import React, { useRef, useState } from 'react';
import { Download, FileText, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { DayMateBackup } from '../types/daymate';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onExportTxt: () => void;
  onImportJson: (payload: DayMateBackup) => void;
  stats: { tasksCount: number; notesCount: number; customPacksCount: number };
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  onExportJson,
  onExportTxt,
  onImportJson,
  stats,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as DayMateBackup;
      if (parsed.app !== 'DayMate' || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.notes)) {
        setFeedback({ type: 'err', message: 'صيغة الملف غير مطابقة لنسخة رفيق اليوم الاحتياطية.' });
        return;
      }
      onImportJson(parsed);
      setFeedback({
        type: 'ok',
        message: `تم استيراد ${parsed.tasks.length} مهمة و ${parsed.notes.length} ملاحظة بنجاح محلياً.`,
      });
    } catch {
      setFeedback({ type: 'err', message: 'تعذرت قراءة الملف؛ تأكد من اختيار ملف JSON صالح.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              النسخ الاحتياطي المحلي (100% أوفلاين)
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stats.tasksCount} مهام · {stats.notesCount} ملاحظات · {stats.customPacksCount} حزم مخصصة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          تُحفظ جميع بياناتك محلياً على جهازك دون أي حسابات أو خوادم. يمكنك تصدير نسخة احتياطية كاملة بصيغة JSON لاستعادتها لاحقاً أو نقلها لهاتف آخر، أو تصدير ملخص نصي للقراءة.
        </p>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onExportJson();
              setFeedback({ type: 'ok', message: 'تم تنزيل ملف النسخة الاحتياطية JSON.' });
            }}
            className="flex min-h-[48px] w-full items-center justify-between rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors"
          >
            <span>تصدير نسخة احتياطية كاملة (JSON)</span>
            <Download className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              onExportTxt();
              setFeedback({ type: 'ok', message: 'تم تنزيل الملخص النصي TXT.' });
            }}
            className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>تصدير ملخص مقروء للمهام والملاحظات (TXT)</span>
            <FileText className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>استيراد نسخة احتياطية من ملف JSON</span>
            <Upload className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {feedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};
