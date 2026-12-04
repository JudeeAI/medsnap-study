import { useState } from 'react';
import { AlertTriangle, Award, Flame, RotateCcw, Target, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { topics } from '../data';
import { calculatePercentage } from '../lib/scoring';
import { clearProgress, loadProgress } from '../lib/storage';
import { getEffectiveCurrentStreak, getLocalDateKey } from '../lib/streak';
import { StudyProgress } from '../types';
import { TopicIcon } from '../components/TopicIcon';
import { SeoHead } from '../components/SeoHead';
import { WeeklyLeaderboard } from '../components/WeeklyLeaderboard';
import { isLeaderboardEnabled } from '../lib/leaderboard';

export function ProgressPage() {
  const [progress, setProgress] = useState<StudyProgress>(loadProgress);
  const [confirmReset, setConfirmReset] = useState(false);

  const todayKey = getLocalDateKey();
  const currentStreak = getEffectiveCurrentStreak(progress.daily, todayKey);
  const bestStreak = progress.daily.bestStreak;

  const quizEntries = Object.values(progress.quizStats);
  const totalQuizAnswered = quizEntries.reduce((acc, s) => acc + s.totalAnswered, 0);
  const totalQuizCorrect = quizEntries.reduce((acc, s) => acc + s.totalCorrect, 0);
  const totalAnswered = totalQuizAnswered + progress.daily.totalDailyAnswered;
  const overallAccuracy = calculatePercentage(totalQuizCorrect, totalQuizAnswered);

  // Weak topics: attempted topics with < 75% accuracy OR topics with review-marked flashcards
  const weakTopics = topics
    .map((topic) => {
      const qs = progress.quizStats[topic.id];
      const fc = progress.flashcardStats[topic.id];
      const accuracy = qs ? calculatePercentage(qs.totalCorrect, qs.totalAnswered) : null;
      const reviewCount = fc?.reviewIds.length ?? 0;
      return {
        topic,
        accuracy,
        attempts: qs?.attempts ?? 0,
        reviewCount,
      };
    })
    .filter((item) => (item.accuracy !== null && item.accuracy < 75) || item.reviewCount > 0)
    .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100));

  const unstartedTopics = topics.filter((t) => !progress.quizStats[t.id]);

  const handleConfirmReset = () => {
    const fresh = clearProgress();
    setProgress(fresh);
    setConfirmReset(false);
  };

  return (
    <section className="space-y-5">
      <SeoHead
        title="Study Progress & Weak Topics"
        description="Track your per-topic nursing quiz accuracy, flashcard mastery, and daily study streaks."
        path="/progress"
      />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Your Progress
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Saved offline on this device. Keep your daily streak alive!
        </p>
      </div>

      {/* Top stats grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Target className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            Answered
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalAnswered}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Award className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            Accuracy
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalQuizAnswered > 0 ? `${overallAccuracy}%` : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
            Current Streak
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {currentStreak}d
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Flame className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            Best Streak
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {bestStreak}d
          </p>
        </div>
      </div>

      {/* Weak topics recommendation */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Suggested to Practise
          </h2>
        </div>

        {weakTopics.length > 0 ? (
          <div className="space-y-2.5">
            {weakTopics.map(({ topic, accuracy, reviewCount }) => (
              <div
                key={topic.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/60 dark:bg-amber-950/30"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {topic.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {accuracy !== null ? `Quiz accuracy: ${accuracy}%` : 'Flashcards need review'}
                    {reviewCount > 0 ? ` • ${reviewCount} cards marked review` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/quizzes/${topic.slug}`}
                    className="inline-flex min-h-[38px] items-center rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
                  >
                    Practise Quiz
                  </Link>
                  {reviewCount > 0 && (
                    <Link
                      to={`/flashcards?topic=${topic.id}`}
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      Cards
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : unstartedTopics.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              No weak quiz scores yet! Try one of these topics next:
            </p>
            <div className="flex flex-wrap gap-2">
              {unstartedTopics.slice(0, 3).map((t) => (
                <Link
                  key={t.id}
                  to={`/quizzes/${t.slug}`}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-300"
                >
                  Start {t.name}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            All attempted topics are above 75% accuracy with no cards flagged for review!
          </p>
        )}
      </div>

      {/* Per-topic accuracy breakdown */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Per-Topic Breakdown
        </h2>
        <div className="space-y-2.5">
          {topics.map((topic) => {
            const qs = progress.quizStats[topic.id];
            const fc = progress.flashcardStats[topic.id];
            const accuracy = qs ? calculatePercentage(qs.totalCorrect, qs.totalAnswered) : 0;
            const knownCards = fc?.knownIds.length ?? 0;

            return (
              <div
                key={topic.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                      <TopicIcon icon={topic.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {topic.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {qs
                          ? `${qs.attempts} ${qs.attempts === 1 ? 'attempt' : 'attempts'} • Best ${qs.bestScore}%`
                          : 'No quiz attempts yet'}{' '}
                        • {knownCards}/{topic.flashcardCount} cards known
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-teal-700 dark:text-teal-400">
                    {qs ? `${accuracy}%` : '—'}
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-300 dark:bg-teal-400"
                    style={{ width: `${qs ? accuracy : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Supabase Weekly Leaderboard (hidden unless configured) */}
      {isLeaderboardEnabled() && (
        <WeeklyLeaderboard
          points={totalQuizCorrect * 10 + currentStreak * 5}
          streak={currentStreak}
        />
      )}

      {/* Reset progress with confirmation step */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {!confirmReset ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Reset Progress</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clear all saved quiz scores, flashcard mastery, and daily streaks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Reset progress
            </button>
          </div>
        ) : (
          <div className="space-y-3" role="alertdialog" aria-labelledby="reset-confirm-title">
            <p id="reset-confirm-title" className="text-sm font-bold text-rose-700 dark:text-rose-300">
              Confirm reset? This cannot be undone.
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              All topic scores, flashcard counts, and your {currentStreak}-day streak will be erased from this device.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Yes, reset everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
