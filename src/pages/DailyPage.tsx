import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Flame, Share2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getTopicById, loadAllQuestions } from '../data';
import { pickDailyQuestion } from '../lib/daily';
import { loadProgress } from '../lib/storage';
import {
  getEffectiveCurrentStreak,
  getLocalDateKey,
  hasAnsweredToday,
  recordDailyAnswer,
} from '../lib/streak';
import { DailyRecord, Question } from '../types';
import { InfographicCard } from '../components/InfographicCard';
import { SeoHead } from '../components/SeoHead';

export function DailyPage() {
  const todayKey = getLocalDateKey();
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [daily, setDaily] = useState<DailyRecord>(() => loadProgress().daily);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const all = await loadAllQuestions();
      if (cancelled) return;
      const picked = pickDailyQuestion(all, todayKey);
      setQuestion(picked);
      const currentDaily = loadProgress().daily;
      setDaily(currentDaily);
      if (picked && hasAnsweredToday(currentDaily, todayKey)) {
        // Already answered today; show explanation state
        setSelectedIndex(
          currentDaily.lastCorrect ? picked.correctIndex : -1
        );
      }
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [todayKey]);

  const effectiveStreak = getEffectiveCurrentStreak(daily, todayKey);
  const answeredToday = hasAnsweredToday(daily, todayKey);

  const handleSelectOption = (idx: number) => {
    if (!question || answeredToday || selectedIndex !== null) return;
    setSelectedIndex(idx);
    const isCorrect = idx === question.correctIndex;
    const updated = recordDailyAnswer(question.id, isCorrect, todayKey);
    setDaily(updated);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/daily`;
    const streakLabel = `${effectiveStreak}-day streak`;
    const resultPhrase = daily.lastCorrect
      ? "I got today's MedSnap question right"
      : "I practised today's MedSnap question";
    const text = `${resultPhrase}, ${streakLabel}. Try it: ${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'MedSnap Study — Daily Question',
          text,
          url: shareUrl,
        });
        setShareFeedback('Shared!');
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setShareFeedback('Result copied to clipboard!');
    } catch {
      setShareFeedback('Could not copy automatically — screenshot to share!');
    }
  };

  if (loading) {
    return (
      <div className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">
        Loading today&apos;s question...
      </div>
    );
  }

  if (!question) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        No daily question available.
      </div>
    );
  }

  const topic = getTopicById(question.topicId);
  const showFeedback = answeredToday || selectedIndex !== null;

  return (
    <section className="space-y-4">
      <SeoHead
        title="Daily Nursing Question & Streak"
        description="Answer today's nursing practice question, build your study streak, and share your result."
        path="/daily"
      />
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-950/40">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950">
            <Flame className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
              Daily Streak
            </p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              {effectiveStreak} {effectiveStreak === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-600 dark:text-slate-300">
          <p className="font-semibold">{todayKey}</p>
          <p>Best: {daily.bestStreak}d</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
          <span>Today&apos;s Question • {topic?.name ?? question.topicId}</span>
          <span className="capitalize text-slate-500 dark:text-slate-400">
            {question.difficulty}
          </span>
        </div>

        <h1 className="text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
          {question.question}
        </h1>

        <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Daily question options">
          {question.options.map((opt, idx) => {
            const isCorrectOption = idx === question.correctIndex;
            const isChosen = selectedIndex === idx;

            let classes =
              'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100';

            if (showFeedback) {
              if (isCorrectOption) {
                classes =
                  'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
              } else if (isChosen) {
                classes =
                  'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
              } else {
                classes =
                  'border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={showFeedback}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-sm font-medium transition-colors ${classes}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </span>
                {showFeedback && isCorrectOption && (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                {showFeedback && isChosen && !isCorrectOption && (
                  <XCircle
                    className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div
              role="status"
              className={`rounded-xl p-3.5 text-sm ${
                daily.lastCorrect
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-200'
              }`}
            >
              <p className="font-bold">
                {daily.lastCorrect
                  ? 'Great job! Daily streak updated.'
                  : `Answer: ${String.fromCharCode(65 + question.correctIndex)}`}
              </p>
              <p className="mt-1.5 leading-relaxed">{question.explanation}</p>
            </div>

            {question.infographic && (
              <InfographicCard
                src={question.infographic}
                alt={`Study infographic for ${topic?.name ?? 'Daily question'}`}
              />
            )}

            <button
              type="button"
              onClick={handleShare}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {shareFeedback ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              Share my result
            </button>

            {shareFeedback && (
              <p className="text-center text-xs font-medium text-teal-700 dark:text-teal-400" role="status">
                {shareFeedback}
              </p>
            )}

            <Link
              to={`/quizzes/${question.topicId}`}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Practise more {topic?.name}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
