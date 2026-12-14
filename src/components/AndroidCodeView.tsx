import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, Layers } from 'lucide-react';
import { ANDROID_FILES, MVP_ROADMAP } from '../data/androidCodebase';

export const AndroidCodeView: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState(ANDROID_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile = ANDROID_FILES.find((f) => f.id === selectedFileId) || ANDROID_FILES[0];

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback silently ignored
    }
  };

  const handleDownloadAll = () => {
    const bundle = ANDROID_FILES.map(
      (f) => `// ==========================================\n// FILE: ${f.relativePath}\n// ${f.summary}\n// ==========================================\n\n${f.code}`
    ).join('\n\n\n');

    const blob = new Blob([bundle], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DayMate_Android_Kotlin_Offline_Bundle.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            بنية أندرويد الكاملة (MVVM + Room + WindowManager)
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            كود Kotlin جاهز للبناء الفوري أوفلاين بدون Firebase أو تسجيل دخول، مقسّم من النسخة الأولية (MVP) حتى خدمة الشخصية العائمة وحزم الشخصيات المستقلة.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAll}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>تنزيل الحزمة البرمجية كاملة</span>
        </button>
      </section>

      {/* Architecture: Procedural IK Gait + Spring-Bone Physics + SceneView Transparency + Foley Audio */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            01. مشي إجرائي IK دون انزلاق
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            يربط ProceduralLocomotionEngine إيقاع الخطوة مباشرة بالسرعة الأرضية لكل شخصية (قفز Gear 5 المطاطي، خطوة سوكونا الخاطفة، واندفاعة أستا)، مع دوران Yaw/Pitch/Roll والظل الديناميكي.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            02. فيزياء النوابض الثانوية
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            يحسب SpringBoneDamper تباطؤ واستقرار القبعة القشية والشعر والعباءة والأجنحة حسب التسارع مع التحوّلات التلقائية المرتبطة بمهام Room (مثل تبدّل يوجي إلى سوكونا عند التأجيل).
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            03. شفافية الأجساد وSceneView
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            تعمل نافذة TYPE_APPLICATION_OVERLAY بـ PixelFormat.TRANSLUCENT دون خلفية، ومع SceneView/Filament يُضبط setZOrderOnTop(true) ونقطة الارتكاز Y=0 أسفل القدمين لمنع القص.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            04. صوتيات وفولي متزامنة
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            يشغّل OfflineAnimeAudioManager أصوات res/raw مع خفض صوت الخطوات (Audio Ducking) تلقائياً عند التحدث أو التحوّل وإلغاء القناة السابقة عند النقر السريع.
          </p>
        </div>
      </section>

      {/* Step-by-step MVP to Full Customization Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            خطوات التنفيذ المتدرّج (من MVP إلى التخصيص الكامل)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {MVP_ROADMAP.map((step) => (
            <div
              key={step.stage}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {step.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{step.subtitle}</p>

              <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {step.deliverables.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700 dark:bg-teal-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                تحقّق المرحلة: {step.verificationNote}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Kotlin / XML / Gradle Explorer */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <FileCode2 className="h-4 w-4 text-teal-700 dark:text-teal-400" />
            <span>ملفات المشروع ({ANDROID_FILES.length})</span>
          </h2>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {ANDROID_FILES.map((file) => {
              const active = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`block w-full px-4 py-3.5 text-right transition-colors ${
                    active
                      ? 'bg-teal-50/70 dark:bg-teal-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <p
                    dir="ltr"
                    className={`truncate font-mono text-xs font-semibold ${
                      active
                        ? 'text-teal-800 dark:text-teal-300'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {file.fileName}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {file.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-slate-100 dark:border-slate-800 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
            <div className="min-w-0">
              <p dir="ltr" className="truncate font-mono text-xs font-semibold text-teal-300">
                {activeFile.relativePath}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">{activeFile.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(activeFile.code, activeFile.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-400" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ الكود</span>
                </>
              )}
            </button>
          </div>

          <pre
            dir="ltr"
            className="max-h-[640px] overflow-auto p-5 font-mono text-xs leading-relaxed text-slate-200"
          >
            <code>{activeFile.code}</code>
          </pre>
        </div>
      </section>
    </div>
  );
};
