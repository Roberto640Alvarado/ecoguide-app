import type { QuestionType } from "@/types/question-type";

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  imageUrl: string | null;
  /** Vacío en preguntas WORD_ORDER. */
  options: string[];
  /** MULTIPLE_CHOICE: la opción correcta. WORD_ORDER: la oración correcta. */
  correctAnswer: string;
  score: number;
}

export interface Test {
  id: string;
  protectedAreaId: string;
  title: string;
  description: string;
  maxAttempts: number;
  passingScore: number;
  questions: Question[];
  isActive: boolean;
  createdAt: string;
}
