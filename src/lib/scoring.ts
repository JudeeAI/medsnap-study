import { Question } from '../types';

export type ShuffledQuestion = Question;

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(question: Question): ShuffledQuestion {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((o) => o.isCorrect);

  return {
    ...question,
    options: shuffled.map((o) => o.text) as [string, string, string, string],
    correctIndex: (newCorrectIndex >= 0 ? newCorrectIndex : 0) as 0 | 1 | 2 | 3,
  };
}

export function prepareQuizSession(questions: Question[]): ShuffledQuestion[] {
  return shuffleArray(questions).map(shuffleQuestionOptions);
}

export function calculatePercentage(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}
