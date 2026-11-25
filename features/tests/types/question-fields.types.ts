import type { Control, FieldErrors } from "react-hook-form";
import type { TestFormValues } from "../schemas/test.schema";

/** Errores de UNA pregunta del formulario (`errors.questions[index]`). */
export type QuestionFieldErrors = NonNullable<
  FieldErrors<TestFormValues>["questions"]
>[number];

/** Props comunes de los bloques de campos según el tipo de pregunta. */
export interface QuestionFieldsProps {
  control: Control<TestFormValues>;
  index: number;
  questionErrors: QuestionFieldErrors | undefined;
}
