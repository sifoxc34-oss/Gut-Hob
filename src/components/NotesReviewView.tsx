import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  MessageSquareQuote,
  Plus,
  Search,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { NoteCategory, QuickNote } from '../types/daymate';

interface NotesReviewViewProps {
  notes: QuickNote[];
  onAddNote: (content: string, detail: string, category: NoteCategory) => void;
  onMarkReviewed: (noteId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onSpeakNote: (note: QuickNote) => void;
}

const CATEGORY_LABELS: Record<NoteCategory, string> = {
  word: 'كلمة ومصطلح',
  learning: 'معلومة تعلّم',
  idea: 'فكرة سريعة',
};

export const NotesReviewView: React.FC<NotesReviewViewProps> = ({
  notes,
  onAddNote,
  onMarkReviewed,
  onDeleteNote,
  onSpeakNote,
}) => {
  const [content, setContent] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState<NoteCategory>('learning');
  const [filter, setFilter] = useState<'all' | NoteCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewCursor, setReviewCursor] = useState(0);
  const cardSwipeRef = React.useRef<{ x: number; y: number } | null>(null);

  const sortedForReview = useMemo(
    () => [...notes].sort((a, b) => a.reviewedCount - b.reviewedCount || a.createdAt - b.createdAt),
    [notes]
  );

  const activeReviewNote =
    sortedForReview.length > 0 ? sortedForReview[reviewCursor % sortedForReview.length] : null;

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (filter !== 'all' && n.category !== filter) return false;
      if (!q) return true;
      return (
        n.content.toLowerCase().includes(q) ||
        (n.detail && n.detail.toLowerCase().includes(q))
      );
    });
  }, [notes, filter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddNote(content.trim(), detail.trim(), category);
    setContent('');
    setDetail('');
  };

  return (
    <div className="space-y-8">
      <section className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
          مفكرة التعلّم والمراجعة السريعة
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          سجّل أي كلمة جديدة أو فكرة في ثوانٍ، وراجعها ببطاقات قصيرة — كما تستخدمها الشخصية العائمة تلقائياً في تعليقاتها الطريفة.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left/Top Column: Rapid Review Card + Quick Add */}
        <div className="space-y-6 lg:col-span-5">
          {/* Rapid Review Deck */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  جلسة مراجعة خاطفة
                </h2>
              </div>
              {activeReviewNote && (
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {CATEGORY_LABELS[activeReviewNote.category]} · راجعتها {activeReviewNote.reviewedCount}×
                </span>
              )}
            </div>

            {activeReviewNote ? (
              <div>
                <div
                  onTouchStart={(e) => {
                    const t = e.touches[0];
                    cardSwipeRef.current = { x: t.clientX, y: t.clientY };
                  }}
                  onTouchEnd={(e) => {
                    if (!cardSwipeRef.current) return;
                    const t = e.changedTouches[0];
                    const dx = t.clientX - cardSwipeRef.current.x;
                    const dy = t.clientY - cardSwipeRef.current.y;
                    cardSwipeRef.current = null;
                    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
                    e.stopPropagation();
                    if (dx > 0) {
                      onMarkReviewed(activeReviewNote.id);
                    }
                    setReviewCursor((c) => c + 1);
                  }}
                  className="my-4 min-h-[120px] select-none rounded-xl bg-slate-50 p-5 transition-transform active:scale-[0.99] dark:bg-slate-950"
                >
                  <p className="text-lg font-bold leading-relaxed text-slate-900 dark:text-slate-50">
                    {activeReviewNote.content}
                  </p>
                  {activeReviewNote.detail && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeReviewNote.detail}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkReviewed(activeReviewNote.id);
                      setReviewCursor((c) => c + 1);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>تذكرتها — التالية</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSpeakNote(activeReviewNote)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <MessageSquareQuote className="h-4 w-4" />
                    <span>علّق عليها</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewCursor((c) => c + 1)}
                    aria-label="البطاقة التالية"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                أضف بطاقة تعلّم جديدة لبدء المراجعة السريعة.
              </p>
            )}
          </div>

          {/* Quick Add Note Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-slate-100">
              إضافة بطاقة جديدة
            </h2>
            <div className="space-y-3">
              <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(['word', 'learning', 'idea'] as NoteCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      category === cat
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="الكلمة أو المعلومة أو الفكرة..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <textarea
                rows={2}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="مثال استخدام أو شرح قصير (اختياري)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>حفظ في المفكرة المحلية</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Searchable Saved Cards Archive */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الملاحظات والكلمات..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'word', label: 'كلمات' },
                  { id: 'learning', label: 'تعلّم' },
                  { id: 'idea', label: 'أفكار' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === item.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                لا توجد بطاقات مطابقة للبحث الحالي.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {filteredNotes.map((note) => (
                <article key={note.id} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {CATEGORY_LABELS[note.category]} · راجعتها{' '}
                        <span className="font-mono tabular-nums">{note.reviewedCount}</span> مرة
                      </p>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                        {note.content}
                      </h3>
                      {note.detail && (
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {note.detail}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSpeakNote(note)}
                        title="استعراض بتعليق الشخصية العائمة"
                        aria-label="تعليق الشخصية"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-teal-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-teal-400"
                      >
                        <MessageSquareQuote className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        aria-label="حذف البطاقة"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
