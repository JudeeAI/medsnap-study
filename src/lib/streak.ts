import { DailyRecord } from '../types';
import { loadProgress, saveProgress } from './storage';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function getEffectiveCurrentStreak(
  daily: DailyRecord,
  todayKey: string = getLocalDateKey()
): number {
  if (!daily.lastAnsweredDate) return 0;
  const yesterdayKey = getPreviousDateKey(todayKey);
  if (daily.lastAnsweredDate === todayKey || daily.lastAnsweredDate === yesterdayKey) {
    return daily.currentStreak;
  }
  return 0;
}

export function hasAnsweredToday(
  daily: DailyRecord,
  todayKey: string = getLocalDateKey()
): boolean {
  return daily.lastAnsweredDate === todayKey;
}

export function recordDailyAnswer(
  questionId: string,
  isCorrect: boolean,
  todayKey: string = getLocalDateKey()
): DailyRecord {
  const progress = loadProgress();
  const prev = progress.daily;

  if (prev.lastAnsweredDate === todayKey) {
    return prev;
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const nextStreak = prev.lastAnsweredDate === yesterdayKey ? prev.currentStreak + 1 : 1;
  const nextBest = Math.max(prev.bestStreak, nextStreak);

  const nextDaily: DailyRecord = {
    lastAnsweredDate: todayKey,
    lastQuestionId: questionId,
    lastCorrect: isCorrect,
    currentStreak: nextStreak,
    bestStreak: nextBest,
    totalDailyAnswered: prev.totalDailyAnswered + 1,
  };

  progress.daily = nextDaily;
  saveProgress(progress);
  return nextDaily;
}
