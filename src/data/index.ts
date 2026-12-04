import topicsJson from './topics.json';
import { Flashcard, Question, Topic } from '../types';

export const topics: Topic[] = topicsJson as Topic[];

export function getTopicById(topicId: string): Topic | undefined {
  return topics.find((t) => t.id === topicId || t.slug === topicId);
}

const quizLoaders: Record<string, () => Promise<Question[]>> = {
  cardiovascular: async () =>
    (await import('./quizzes/cardiovascular.json')).default as unknown as Question[],
  pharmacology: async () =>
    (await import('./quizzes/pharmacology.json')).default as unknown as Question[],
  fundamentals: async () =>
    (await import('./quizzes/fundamentals.json')).default as unknown as Question[],
  respiratory: async () =>
    (await import('./quizzes/respiratory.json')).default as unknown as Question[],
  endocrine: async () =>
    (await import('./quizzes/endocrine.json')).default as unknown as Question[],
  'maternal-child': async () =>
    (await import('./quizzes/maternal-child.json')).default as unknown as Question[],
};

const flashcardLoaders: Record<string, () => Promise<Flashcard[]>> = {
  cardiovascular: async () =>
    (await import('./flashcards/cardiovascular.json')).default as unknown as Flashcard[],
  pharmacology: async () =>
    (await import('./flashcards/pharmacology.json')).default as unknown as Flashcard[],
  fundamentals: async () =>
    (await import('./flashcards/fundamentals.json')).default as unknown as Flashcard[],
  respiratory: async () =>
    (await import('./flashcards/respiratory.json')).default as unknown as Flashcard[],
  endocrine: async () =>
    (await import('./flashcards/endocrine.json')).default as unknown as Flashcard[],
  'maternal-child': async () =>
    (await import('./flashcards/maternal-child.json')).default as unknown as Flashcard[],
};

export async function loadQuestionsByTopic(topicId: string): Promise<Question[]> {
  const loader = quizLoaders[topicId];
  if (!loader) return [];
  return loader();
}

export async function loadAllQuestions(): Promise<Question[]> {
  const entries = await Promise.all(topics.map((topic) => loadQuestionsByTopic(topic.id)));
  return entries.flat();
}

export async function loadFlashcardsByTopic(topicId: string): Promise<Flashcard[]> {
  const loader = flashcardLoaders[topicId];
  if (!loader) return [];
  return loader();
}

export async function loadAllFlashcards(): Promise<Flashcard[]> {
  const entries = await Promise.all(topics.map((topic) => loadFlashcardsByTopic(topic.id)));
  return entries.flat();
}
