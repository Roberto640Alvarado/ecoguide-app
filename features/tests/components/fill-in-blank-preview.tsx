"use client";

import { useWatch } from "react-hook-form";
import { useLanguageStore } from "@/store/language-store";
import { splitAroundBlank } from "@/lib/utils/sentence";
import type { QuestionFieldsProps } from "../types/question-fields.types";

/**
 * Vista previa de "completar el espacio": la oración con el hueco y, si ya
 * se eligió, la ficha correcta dentro de él.
 */
export function FillInBlankPreview({
  control,
  index,
}: Omit<QuestionFieldsProps, "questionErrors">) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const sentence = useWatch({ control, name: `questions.${index}.question` }) ?? "";
  const correctAnswer =
    useWatch({ control, name: `questions.${index}.correctAnswer` }) ?? "";
  const parts = splitAroundBlank(sentence);

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border px-3 py-2.5">
      <p className="text-xs text-muted">
        {en ? "Preview for the student:" : "Vista previa para el estudiante:"}
      </p>
      {parts ? (
        <p className="text-sm leading-8 text-foreground">
          {parts.before}
          <span
            className={`mx-1 inline-flex min-w-16 items-center justify-center rounded-lg border-2 border-dashed px-2 align-middle text-xs font-semibold leading-6 ${
              correctAnswer
                ? "border-success bg-success-soft text-success-soft-foreground"
                : "border-border text-muted"
            }`}
          >
            {correctAnswer || "?"}
          </span>
          {parts.after}
        </p>
      ) : (
        <p className="text-xs italic text-muted">
          {en
            ? "Write the sentence with exactly one blank (___)."
            : "Escribe la oración con exactamente un espacio (___)."}
        </p>
      )}
    </div>
  );
}
