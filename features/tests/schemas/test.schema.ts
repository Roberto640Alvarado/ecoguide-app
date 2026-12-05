import { z } from "zod";
import {
  QUESTION_TYPES,
  TRUE_FALSE_ANSWERS,
  WORD_ORDER_MAX_WORDS,
  WORD_ORDER_MIN_WORDS,
} from "@/types/question-type";
import { countBlanks, splitSentenceIntoWords } from "@/lib/utils/sentence";

/**
 * Espeja CreateQuestionDto de la API. Un solo objeto para ambos tipos (en vez
 * de una unión discriminada) para que el docente pueda cambiar el tipo de
 * una pregunta sin que react-hook-form pierda el registro de sus campos; las
 * reglas propias de cada tipo viven en el superRefine de testSchema.
 */
const questionSchema = z.object({
  type: z.enum([
    QUESTION_TYPES.MULTIPLE_CHOICE,
    QUESTION_TYPES.WORD_ORDER,
    QUESTION_TYPES.FILL_IN_BLANK,
    QUESTION_TYPES.TRUE_FALSE,
  ]),
  question: z.string().min(3, "La pregunta debe tener al menos 3 caracteres."),
  // `null` = sin imagen. No se usa `undefined` porque react-hook-form lo
  // ignora y vuelve al valor anterior (la imagen no se podía quitar).
  imageUrl: z.string().url("La imagen debe ser una URL válida.").nullable(),
  options: z.array(z.string()),
  correctAnswer: z.string(),
  score: z.number().int().min(1, "El puntaje debe ser mayor a 0."),
});

/**
 * Espeja CreateTestDto/UpdateTestDto de la API. La validación cruzada vive
 * en superRefine, igual patrón que flashCardSchema, para poder anclar cada
 * error al campo exacto (ej. `questions.0.correctAnswer`):
 * - MULTIPLE_CHOICE: al menos 2 opciones y respuesta correcta entre ellas.
 * - WORD_ORDER: oración correcta con WORD_ORDER_MIN_WORDS..MAX palabras.
 * - FILL_IN_BLANK: oración con exactamente un "___", más las reglas de
 *   opción múltiple para las fichas.
 * - TRUE_FALSE: respuesta "true" o "false".
 * - Puntaje mínimo no mayor al total posible.
 */
export const testSchema = z
  .object({
    protectedAreaId: z.string().min(1),
    title: z.string().min(3, "El título debe tener al menos 3 caracteres."),
    description: z
      .string()
      .min(10, "La descripción debe tener al menos 10 caracteres."),
    maxAttempts: z.number().int().min(1, "Debe permitir al menos 1 intento."),
    passingScore: z
      .number()
      .int()
      .min(0, "El puntaje mínimo no puede ser negativo."),
    questions: z.array(questionSchema).min(1, "Agrega al menos 1 pregunta."),
    isActive: z.boolean(),
  })
  .superRefine((data, ctx) => {
    data.questions.forEach((question, index) => {
      if (question.type === QUESTION_TYPES.WORD_ORDER) {
        const wordCount = splitSentenceIntoWords(question.correctAnswer).length;

        if (
          wordCount < WORD_ORDER_MIN_WORDS ||
          wordCount > WORD_ORDER_MAX_WORDS
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["questions", index, "correctAnswer"],
            message: `La oración correcta debe tener entre ${WORD_ORDER_MIN_WORDS} y ${WORD_ORDER_MAX_WORDS} palabras.`,
          });
        }

        return;
      }

      if (question.type === QUESTION_TYPES.TRUE_FALSE) {
        const isValid = Object.values(TRUE_FALSE_ANSWERS).some(
          (answer) => answer === question.correctAnswer,
        );

        if (!isValid) {
          ctx.addIssue({
            code: "custom",
            path: ["questions", index, "correctAnswer"],
            message: "Indica si la afirmación es verdadera o falsa.",
          });
        }

        return;
      }

      if (
        question.type === QUESTION_TYPES.FILL_IN_BLANK &&
        countBlanks(question.question) !== 1
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "question"],
          message: "La oración debe tener exactamente un espacio marcado con ___.",
        });
      }

      const nonEmptyOptions = question.options.filter(
        (option) => option.trim().length > 0,
      );

      if (nonEmptyOptions.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "options"],
          message: "Cada pregunta necesita al menos 2 opciones con texto.",
        });
      }

      if (
        question.correctAnswer.trim().length === 0 ||
        !nonEmptyOptions.includes(question.correctAnswer)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "correctAnswer"],
          message: "Selecciona cuál opción es la respuesta correcta.",
        });
      }
    });

    const totalScore = data.questions.reduce((sum, q) => sum + (q.score || 0), 0);

    if (data.passingScore > totalScore) {
      ctx.addIssue({
        code: "custom",
        path: ["passingScore"],
        message: `El puntaje mínimo no puede ser mayor al puntaje total posible (${totalScore}).`,
      });
    }
  });

export type TestFormValues = z.infer<typeof testSchema>;
export type QuestionFormValues = TestFormValues["questions"][number];
