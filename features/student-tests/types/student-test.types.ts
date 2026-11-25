import type { QuestionType } from "@/types/question-type";

/**
 * Pregunta para RESOLVERLA. En MULTIPLE_CHOICE trae `options` (y `words`
 * vacío); en WORD_ORDER trae `words`, las palabras de la oración ya
 * desordenadas por la API (y `options` vacío).
 */
export interface StudentQuestion {
  id: string;
  type: QuestionType;
  question: string;
  imageUrl: string | null;
  options: string[];
  words: string[];
  score: number;
}

/** Config del examen para RESOLVERLO — nunca incluye correctAnswer. */
export interface StudentTestConfig {
  id: string;
  protectedAreaId: string;
  title: string;
  description: string;
  maxAttempts: number;
  passingScore: number;
  attemptsUsed: number;
  attemptsRemaining: number;
  questions: StudentQuestion[];
}

export interface AnswerResult {
  questionId: string;
  studentAnswer: string;
  isCorrect: boolean;
  /** Solo WORD_ORDER: la oración correcta, revelada después de calificar. */
  correctSentence?: string | null;
}

export interface StudentTestResult {
  id: string;
  protectedAreaId: string;
  testId: string;
  attempt: number;
  score: number;
  passingScore: number;
  passed: boolean;
  answers: AnswerResult[];
  createdAt: string;
}

/** Uso del docente: incluye la pregunta, opciones y respuesta correcta. */
export interface TeacherAnswerResult {
  questionId: string;
  type: QuestionType;
  question: string;
  imageUrl: string | null;
  options: string[];
  correctAnswer: string;
  studentAnswer: string;
  isCorrect: boolean;
  points: number;
}

export interface TeacherStudentTestResult {
  id: string;
  protectedAreaId: string;
  testId: string;
  attempt: number;
  score: number;
  passingScore: number;
  passed: boolean;
  answers: TeacherAnswerResult[];
  createdAt: string;
}
