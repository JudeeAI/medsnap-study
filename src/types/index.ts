export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  questionCount: number;
  flashcardCount: number;
  isSample?: boolean;
}

export interface Question {
  id: string;
  topicId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  infographic?: string;
  difficulty: Difficulty;
  reviewed: boolean;
}

export interface Flashcard {
  id: string;
  topicId: string;
  front: string;
  back: string;
  reviewed: boolean;
}

export interface TopicQuizStats {
  bestScore: number; // percentage 0-100
  attempts: number;
  totalAnswered: number;
  totalCorrect: number;
  lastAttemptAt: string;
}

export interface TopicFlashcardStats {
  knownIds: string[];
  reviewIds: string[];
}

export interface DailyRecord {
  lastAnsweredDate: string | null; // YYYY-MM-DD in local time
  lastQuestionId: string | null;
  lastCorrect: boolean | null;
  currentStreak: number;
  bestStreak: number;
  totalDailyAnswered: number;
}

export interface StudyProgress {
  quizStats: Record<string, TopicQuizStats>;
  flashcardStats: Record<string, TopicFlashcardStats>;
  daily: DailyRecord;
}
