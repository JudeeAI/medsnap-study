import { ChevronRight, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { topics } from '../data';
import { loadProgress } from '../lib/storage';
import { TopicIcon } from '../components/TopicIcon';
import { SeoHead } from '../components/SeoHead';

export function QuizzesPage() {
  const progress = loadProgress();

  return (
    <section className="space-y-5">
      <SeoHead
        title="Nursing Quizzes by Topic"
        description="Practise Cardiovascular, Pharmacology, Fundamentals, Respiratory, Endocrine, and Maternal & Child Health nursing quizzes."
        path="/quizzes"
      />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Topic Quizzes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Pick a nursing topic. Questions and answer choices shuffle on every attempt.
        </p>
      </div>

      <div className="space-y-3">
        {topics.map((topic) => {
          const stats = progress.quizStats[topic.id];
          return (
            <Link
              key={topic.id}
              to={`/quizzes/${topic.slug}`}
              className="flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-teal-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-500"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
                  <TopicIcon icon={topic.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {topic.name}
                    </h2>
                    {topic.isSample && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Sample
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {topic.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>{topic.questionCount} questions</span>
                    {stats && (
                      <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                        <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                        Best: {stats.bestScore}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
