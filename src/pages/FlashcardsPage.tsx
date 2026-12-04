import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, RotateCcw, Shuffle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { loadAllFlashcards, loadFlashcardsByTopic, topics } from '../data';
import { shuffleArray } from '../lib/scoring';
import { loadProgress, updateFlashcardStatus } from '../lib/storage';
import { Flashcard, StudyProgress } from '../types';
import { SeoHead } from '../components/SeoHead';

export function FlashcardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'cardiovascular';

  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialTopic);
  const [allCards, setAllCards] = useState<Flashcard[]>([]);
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);
  const [progress, setProgress] = useState<StudyProgress>(loadProgress);

  // Touch swipe tracking
  const touchStartX = useRef<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const buildQueue = useCallback((cards: Flashcard[], currentProgress: StudyProgress) => {
    const reviewPriority: Flashcard[] = [];
    const unseen: Flashcard[] = [];
    const known: Flashcard[] = [];

    for (const card of cards) {
      const stats = currentProgress.flashcardStats[card.topicId];
      if (stats?.reviewIds.includes(card.id)) {
        reviewPriority.push(card);
      } else if (stats?.knownIds.includes(card.id)) {
        known.push(card);
      } else {
        unseen.push(card);
      }
    }

    return [
      ...shuffleArray(reviewPriority),
      ...shuffleArray(unseen),
      ...shuffleArray(known),
    ];
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const cards =
        selectedTopicId === 'all'
          ? await loadAllFlashcards()
          : await loadFlashcardsByTopic(selectedTopicId);
      if (cancelled) return;
      const currentProg = loadProgress();
      setProgress(currentProg);
      setAllCards(cards);
      setQueue(buildQueue(cards, currentProg));
      setIsFlipped(false);
      setSessionReviewedCount(0);
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedTopicId, buildQueue]);

  const handleTopicChange = (topicId: string) => {
    setSelectedTopicId(topicId);
    setSearchParams({ topic: topicId }, { replace: true });
  };

  const topicStatsSummary = useMemo(() => {
    let knownCount = 0;
    let reviewCount = 0;

    for (const card of allCards) {
      const stats = progress.flashcardStats[card.topicId];
      if (stats?.knownIds.includes(card.id)) {
        knownCount += 1;
      } else if (stats?.reviewIds.includes(card.id)) {
        reviewCount += 1;
      }
    }

    const unknownCount = Math.max(0, allCards.length - knownCount);
    return {
      total: allCards.length,
      knownCount,
      unknownCount,
      reviewCount,
    };
  }, [allCards, progress]);

  const currentCard = queue[0];

  const handleMark = (status: 'known' | 'review') => {
    if (!currentCard) return;
    const updated = updateFlashcardStatus(currentCard.topicId, currentCard.id, status);
    setProgress(updated);
    setSessionReviewedCount((c) => c + 1);
    setIsFlipped(false);
    setSwipeOffset(0);

    setQueue((prev) => {
      const [, ...rest] = prev;
      if (status === 'known') {
        return rest;
      }
      // Spaced-repetition-lite: re-insert card 2-3 positions ahead in same session
      const insertAt = Math.min(2, rest.length);
      const nextQueue = [...rest];
      nextQueue.splice(insertAt, 0, currentCard);
      return nextQueue;
    });
  };

  const handleRestart = (onlyUnknown: boolean) => {
    const currentProg = loadProgress();
    setProgress(currentProg);
    const filtered = onlyUnknown
      ? allCards.filter((c) => !currentProg.flashcardStats[c.topicId]?.knownIds.includes(c.id))
      : allCards;
    setQueue(buildQueue(filtered, currentProg));
    setIsFlipped(false);
    setSessionReviewedCount(0);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.touches[0].clientX - touchStartX.current;
    setSwipeOffset(Math.max(-90, Math.min(90, delta)));
  };

  const onTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (swipeOffset > 65) {
      handleMark('known');
    } else if (swipeOffset < -65) {
      handleMark('review');
    } else {
      setSwipeOffset(0);
    }
    touchStartX.current = null;
  };

  return (
    <section className="space-y-4">
      <SeoHead
        title="Nursing Flashcards"
        description="Tap-to-flip nursing and medical student flashcards with spaced repetition across key clinical topics."
        path="/flashcards"
      />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Flashcards
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Tap card to flip. Cards marked &ldquo;Review again&rdquo; return sooner this session.
        </p>
      </div>

      {/* Topic filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter flashcards by topic">
        <button
          type="button"
          onClick={() => handleTopicChange('all')}
          className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            selectedTopicId === 'all'
              ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          All Topics
        </button>
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => handleTopicChange(topic.id)}
            className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedTopicId === topic.id
                ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {topic.name}
          </button>
        ))}
      </div>

      {/* Known vs Unknown stats bar */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
            {topicStatsSummary.knownCount}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Known</p>
        </div>
        <div>
          <p className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
            {topicStatsSummary.unknownCount}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            To Learn
          </p>
        </div>
        <div>
          <p className="text-lg font-extrabold text-slate-800 dark:text-slate-200">
            {queue.length}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            In Queue
          </p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Loading flashcards...
        </div>
      ) : currentCard ? (
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={
              isFlipped
                ? `Answer: ${currentCard.back}. Tap to show question.`
                : `Prompt: ${currentCard.front}. Tap to flip and reveal answer.`
            }
            onClick={() => setIsFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlipped((f) => !f);
              }
            }}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            style={{
              transform: swipeOffset ? `translateX(${swipeOffset}px)` : undefined,
            }}
            className={`flex min-h-[240px] cursor-pointer select-none flex-col justify-between rounded-3xl border-2 p-6 shadow-sm transition-transform ${
              isFlipped
                ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-950/30'
                : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide">
              <span className="text-teal-700 dark:text-teal-400">
                {isFlipped ? 'Answer' : 'Prompt'}
              </span>
              <span className="text-slate-400 dark:text-slate-500">
                {topics.find((t) => t.id === currentCard.topicId)?.name}
              </span>
            </div>

            <div className="my-auto py-4 text-center">
              <p
                className={
                  isFlipped
                    ? 'text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100'
                    : 'text-lg font-bold leading-snug text-slate-900 dark:text-white'
                }
              >
                {isFlipped ? currentCard.back : currentCard.front}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isFlipped ? 'Tap to view prompt' : 'Tap to flip • Swipe right = Knew it'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleMark('review')}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Review again
            </button>
            <button
              type="button"
              onClick={() => handleMark('known')}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Knew it
            </button>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Cards studied this session: {sessionReviewedCount}
          </p>
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            Session Complete!
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You marked all cards in this deck as known ({sessionReviewedCount} reviews completed).
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => handleRestart(false)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Shuffle &amp; study again
            </button>
            {topicStatsSummary.unknownCount > 0 && (
              <button
                type="button"
                onClick={() => handleRestart(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                Study unknown only ({topicStatsSummary.unknownCount})
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
