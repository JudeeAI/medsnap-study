import { ArrowRight, BarChart3, ClipboardCheck, Flame, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { topics } from '../data';
import { loadProgress } from '../lib/storage';
import { getEffectiveCurrentStreak, getLocalDateKey, hasAnsweredToday } from '../lib/streak';
import { TopicIcon } from '../components/TopicIcon';
import { SeoHead } from '../components/SeoHead';

export function HomePage() {
  const progress = loadProgress();
  const todayKey = getLocalDateKey();
  const streak = getEffectiveCurrentStreak(progress.daily, todayKey);
  const doneToday = hasAnsweredToday(progress.daily, todayKey);

  const totalAnswered =
    Object.values(progress.quizStats).reduce((acc, s) => acc + s.totalAnswered, 0) +
    progress.daily.totalDailyAnswered;

  const cardioStats = progress.quizStats['cardiovascular'];

  return (
    <section className="space-y-5">
      <SeoHead
        title="MedSnap Study — Nursing Quizzes & Flashcards by @medsnapdaily"
        description="Free, lightweight, offline-ready nursing and medical student quizzes, flashcards, and daily questions by @medsnapdaily."
        path="/"
      />
      {/* Hero / Daily Streak Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-700 to-teal-800 p-5 text-white shadow-sm dark:from-teal-600 dark:to-teal-800">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
              MedSnap Study • @medsnapdaily
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
              Bite-sized nursing prep
            </h1>
            <p className="mt-1 text-sm text-teal-50/90">
              Fast, offline-ready quizzes and flashcards built for studying on the go.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-center rounded-2xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
            <Flame className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <span className="mt-0.5 text-lg font-extrabold leading-none">{streak}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-teal-100">
              Streak
            </span>
          </div>
        </div>

        <Link
          to="/daily"
          className="mt-4 flex min-h-[48px] w-full items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-bold text-teal-900 shadow-sm transition-colors hover:bg-teal-50"
        >
          <span>
            {doneToday ? "Today's Daily Question Complete — View" : "Answer Today's Daily Question"}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/quizzes/cardiovascular"
          className="flex min-h-[104px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Cardiovascular Quiz
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cardioStats ? `Best: ${cardioStats.bestScore}%` : '20 clinical questions'}
            </p>
          </div>
        </Link>

        <Link
          to="/flashcards?topic=cardiovascular"
          className="flex min-h-[104px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Flashcards Deck
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              25 Cardiovascular cards
            </p>
          </div>
        </Link>
      </div>

      {/* Topics Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Study Topics</h2>
          <Link
            to="/quizzes"
            className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            See all
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {topics.map((topic) => (
            <Link
              key={topic.id}
              to={`/quizzes/${topic.slug}`}
              className="flex min-h-[60px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                <TopicIcon icon={topic.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {topic.name}
                  </p>
                  {topic.isSample && (
                    <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Sample
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {topic.questionCount} Qs • {topic.flashcardCount} cards
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Snapshot footer card */}
      <Link
        to="/progress"
        className="flex min-h-[56px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3">
          <BarChart3 className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Total questions answered: {totalAnswered}
          </span>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
      </Link>
    </section>
  );
}
