import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getTopicById, loadQuestionsByTopic } from '../data';
import { calculatePercentage, prepareQuizSession, ShuffledQuestion } from '../lib/scoring';
import { loadProgress, recordQuizAttempt } from '../lib/storage';
import { Question } from '../types';
import { InfographicCard } from '../components/InfographicCard';
import { SeoHead } from '../components/SeoHead';

interface AnswerRecord {
  question: ShuffledQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export function QuizPlayPage() {
  const { topicId = '' } = useParams();
  const navigate = useNavigate();
  const topic = getTopicById(topicId);

  const [allSourceQuestions, setAllSourceQuestions] = useState<Question[]>([]);
  const [sessionQuestions, setSessionQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [isRetryMode, setIsRetryMode] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bestScore, setBestScore] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (!topic) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const qs = await loadQuestionsByTopic(topic.id);
      if (cancelled) return;
      setAllSourceQuestions(qs);
      setSessionQuestions(prepareQuizSession(qs));
      setCurrentIndex(0);
      setSelectedIndex(null);
      setAnswers([]);
      setIsRetryMode(false);
      setFinished(false);
      setBestScore(loadProgress().quizStats[topic.id]?.bestScore ?? 0);
      setLoading(false);
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [topic]);

  if (loading) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Loading quiz...
        </p>
      </div>
    );
  }

  if (!topic || sessionQuestions.length === 0) {
    return (
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-bold">Topic not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This quiz topic could not be loaded.
        </p>
        <Link
          to="/quizzes"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Back to Quizzes
        </Link>
      </section>
    );
  }

  const startFreshQuiz = (questionsToUse: Question[], retryFlag: boolean) => {
    setSessionQuestions(prepareQuizSession(questionsToUse));
    setCurrentIndex(0);
    setSelectedIndex(null);
    setAnswers([]);
    setIsRetryMode(retryFlag);
    setFinished(false);
  };

  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const totalCount = answers.length;
    const scorePct = calculatePercentage(correctCount, totalCount);
    const missed = answers.filter((a) => !a.isCorrect);

    return (
      <section className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
            {topic.name} {isRetryMode ? '• Missed Review' : ''}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            {scorePct}%
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            You answered {correctCount} of {totalCount} correctly.
          </p>
          <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Best full-topic score: {bestScore}%
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            {missed.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const missedIds = new Set(missed.map((m) => m.question.id));
                  const sourceMissed = allSourceQuestions.filter((q) => missedIds.has(q.id));
                  startFreshQuiz(sourceMissed, true);
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Retry missed questions ({missed.length})
              </button>
            )}

            <button
              type="button"
              onClick={() => startFreshQuiz(allSourceQuestions, false)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Retake full {topic.name} quiz
            </button>

            <button
              type="button"
              onClick={() => navigate('/quizzes')}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-semibold text-teal-700 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/60"
            >
              Try another topic
            </button>
          </div>
        </div>

        {missed.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Missed Questions ({missed.length})
            </h2>
            {missed.map(({ question, selectedIndex: chosen }) => (
              <div
                key={question.id}
                className="rounded-2xl border border-rose-200 bg-white p-4 dark:border-rose-900/60 dark:bg-slate-900"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {question.question}
                </p>
                <p className="mt-2 text-xs text-rose-700 dark:text-rose-400">
                  <span className="font-semibold">Your answer:</span>{' '}
                  {question.options[chosen]}
                </p>
                <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                  <span className="font-semibold">Correct answer:</span>{' '}
                  {question.options[question.correctIndex]}
                </p>
                <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {question.explanation}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            Clean sweep! You got every question right in this session.
          </div>
        )}
      </section>
    );
  }

  const currentQuestion = sessionQuestions[currentIndex];
  const hasAnswered = selectedIndex !== null;
  const progressPct = Math.round(((currentIndex + (hasAnswered ? 1 : 0)) / sessionQuestions.length) * 100);

  const handleSelectOption = (idx: number) => {
    if (hasAnswered) return;
    setSelectedIndex(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    setAnswers((prev) => [
      ...prev,
      { question: currentQuestion, selectedIndex: idx, isCorrect },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedIndex(null);
    } else {
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const updated = recordQuizAttempt(
        topic.id,
        correctCount,
        sessionQuestions.length,
        !isRetryMode
      );
      setBestScore(updated.quizStats[topic.id]?.bestScore ?? 0);
      setFinished(true);
    }
  };

  return (
    <section className="space-y-4">
      <SeoHead
        title={`${topic.name} Nursing Quiz`}
        description={`${topic.description} (${topic.questionCount} questions with explanations).`}
        path={`/quizzes/${topic.slug}`}
      />
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/quizzes"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Topics
        </Link>
        <span className="truncate text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
          {topic.name}
        </span>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            Question {currentIndex + 1} of {sessionQuestions.length}
          </span>
          <span className="capitalize">{currentQuestion.difficulty}</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-300 dark:bg-teal-400"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-base font-bold leading-snug text-slate-900 dark:text-white sm:text-lg">
          {currentQuestion.question}
        </h1>

        <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((option, idx) => {
            const isChosen = selectedIndex === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;

            let optionClasses =
              'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-500 hover:bg-teal-50/50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-teal-400';

            if (hasAnswered) {
              if (isCorrectOption) {
                optionClasses =
                  'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
              } else if (isChosen) {
                optionClasses =
                  'border-rose-600 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
              } else {
                optionClasses =
                  'border-slate-200 bg-slate-50/60 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-sm font-medium transition-colors ${optionClasses}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{option}</span>
                </span>

                {hasAnswered && isCorrectOption && (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                {hasAnswered && isChosen && !isCorrectOption && (
                  <XCircle
                    className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant feedback + explanation + infographic */}
        {hasAnswered && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div
              className={`rounded-xl p-3.5 text-sm ${
                selectedIndex === currentQuestion.correctIndex
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
              }`}
              role="status"
            >
              <p className="font-bold">
                {selectedIndex === currentQuestion.correctIndex
                  ? 'Correct!'
                  : `Not quite — Correct answer: ${String.fromCharCode(
                      65 + currentQuestion.correctIndex
                    )}`}
              </p>
              <p className="mt-1.5 leading-relaxed">{currentQuestion.explanation}</p>
            </div>

            {currentQuestion.infographic && (
              <InfographicCard
                src={currentQuestion.infographic}
                alt={`Study infographic for ${topic.name}`}
              />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {currentIndex + 1 < sessionQuestions.length ? 'Next Question' : 'View Results'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
