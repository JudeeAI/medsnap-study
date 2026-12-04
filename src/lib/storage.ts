import { DailyRecord, StudyProgress, TopicFlashcardStats, TopicQuizStats } from '../types';

const STORAGE_KEY = 'medsnap_study_progress_v1';

export const DEFAULT_DAILY: DailyRecord = {
  lastAnsweredDate: null,
  lastQuestionId: null,
  lastCorrect: null,
  currentStreak: 0,
  bestStreak: 0,
  totalDailyAnswered: 0,
};

export const DEFAULT_PROGRESS: StudyProgress = {
  quizStats: {},
  flashcardStats: {},
  daily: { ...DEFAULT_DAILY },
};

export function loadProgress(): StudyProgress {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_PROGRESS);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      quizStats: parsed.quizStats ?? {},
      flashcardStats: parsed.flashcardStats ?? {},
      daily: { ...DEFAULT_DAILY, ...(parsed.daily ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress: StudyProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function clearProgress(): StudyProgress {
  const fresh = structuredClone(DEFAULT_PROGRESS);
  saveProgress(fresh);
  return fresh;
}

export function recordQuizAttempt(
  topicId: string,
  correctCount: number,
  totalCount: number,
  isFullTopicAttempt: boolean
): StudyProgress {
  const progress = loadProgress();
  const prev: TopicQuizStats = progress.quizStats[topicId] ?? {
    bestScore: 0,
    attempts: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    lastAttemptAt: new Date().toISOString(),
  };

  const scorePct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  progress.quizStats[topicId] = {
    bestScore: isFullTopicAttempt ? Math.max(prev.bestScore, scorePct) : prev.bestScore,
    attempts: prev.attempts + 1,
    totalAnswered: prev.totalAnswered + totalCount,
    totalCorrect: prev.totalCorrect + correctCount,
    lastAttemptAt: new Date().toISOString(),
  };

  saveProgress(progress);
  return progress;
}

export function updateFlashcardStatus(
  topicId: string,
  cardId: string,
  status: 'known' | 'review'
): StudyProgress {
  const progress = loadProgress();
  const prev: TopicFlashcardStats = progress.flashcardStats[topicId] ?? {
    knownIds: [],
    reviewIds: [],
  };

  const knownSet = new Set(prev.knownIds);
  const reviewSet = new Set(prev.reviewIds);

  if (status === 'known') {
    knownSet.add(cardId);
    reviewSet.delete(cardId);
  } else {
    reviewSet.add(cardId);
    knownSet.delete(cardId);
  }

  progress.flashcardStats[topicId] = {
    knownIds: Array.from(knownSet),
    reviewIds: Array.from(reviewSet),
  };

  saveProgress(progress);
  return progress;
}
