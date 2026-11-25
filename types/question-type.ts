/**
 * Tipos de pregunta de los exámenes, en espejo del enum `QuestionType` de
 * ecoguide-api. Compartido entre `features/tests` (panel TEACHER) y
 * `features/student-tests` (vista STUDENT).
 */
export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "MULTIPLE_CHOICE",
  WORD_ORDER: "WORD_ORDER",
  FILL_IN_BLANK: "FILL_IN_BLANK",
  TRUE_FALSE: "TRUE_FALSE",
} as const;

export type QuestionType = (typeof QUESTION_TYPES)[keyof typeof QUESTION_TYPES];

/** Mismos límites que WORD_ORDER_MIN_WORDS/WORD_ORDER_MAX_WORDS en la API. */
export const WORD_ORDER_MIN_WORDS = 2;
export const WORD_ORDER_MAX_WORDS = 25;

/** Respuestas de TRUE_FALSE (mismos valores que guarda la API). */
export const TRUE_FALSE_ANSWERS = {
  TRUE: "true",
  FALSE: "false",
} as const;

export type TrueFalseAnswer =
  (typeof TRUE_FALSE_ANSWERS)[keyof typeof TRUE_FALSE_ANSWERS];

/** Tipos en los que el docente escribe las opciones (fichas). */
export const QUESTION_TYPES_WITH_OPTIONS: QuestionType[] = [
  QUESTION_TYPES.MULTIPLE_CHOICE,
  QUESTION_TYPES.FILL_IN_BLANK,
];

/** Convierte un valor guardado en TrueFalseAnswer, o undefined si no lo es. */
export function toTrueFalseAnswer(value: string | undefined): TrueFalseAnswer | undefined {
  return value === TRUE_FALSE_ANSWERS.TRUE || value === TRUE_FALSE_ANSWERS.FALSE
    ? value
    : undefined;
}
