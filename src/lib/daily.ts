import { Question } from '../types';
import { getLocalDateKey } from './streak';

function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pickDailyQuestion(
  allQuestions: Question[],
  dateKey: string = getLocalDateKey()
): Question | null {
  if (allQuestions.length === 0) return null;
  const sorted = [...allQuestions].sort((a, b) => a.id.localeCompare(b.id));
  const index = hashDateKey(dateKey) % sorted.length;
  return sorted[index];
}
