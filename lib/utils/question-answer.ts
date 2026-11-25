import {
  QUESTION_TYPES,
  TRUE_FALSE_ANSWERS,
  type QuestionType,
} from "@/types/question-type";

/**
 * Texto para mostrar una respuesta guardada. En verdadero/falso la API
 * guarda "true"/"false"; aquí se muestra como "Verdadero"/"Falso" (o
 * "True"/"False" en inglés). Los demás tipos se muestran tal cual.
 */
export function formatAnswerForDisplay(
  type: QuestionType | undefined,
  value: string,
  language: string,
): string {
  if (type !== QUESTION_TYPES.TRUE_FALSE) return value;

  const en = language === "en";

  if (value === TRUE_FALSE_ANSWERS.TRUE) return en ? "True" : "Verdadero";
  if (value === TRUE_FALSE_ANSWERS.FALSE) return en ? "False" : "Falso";

  return value;
}
