"use client";

import { Controller, useWatch } from "react-hook-form";
import { TextField } from "@/components/ui/text-field";
import { useLanguageStore } from "@/store/language-store";
import { splitSentenceIntoWords } from "@/lib/utils/sentence";
import type { QuestionFieldsProps } from "../types/question-fields.types";

/**
 * "Ordenar palabras": oración correcta + vista previa de las palabras (la API
 * las divide y desordena para el estudiante).
 */
export function WordOrderFields({ control, index, questionErrors }: QuestionFieldsProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const correctSentence =
    useWatch({ control, name: `questions.${index}.correctAnswer` }) ?? "";
  const previewWords = splitSentenceIntoWords(correctSentence);

  return (
    <div className="flex flex-col gap-3">
      <Controller
        control={control}
        name={`questions.${index}.correctAnswer`}
        render={({ field }) => (
          <TextField
            {...field}
            label={en ? "Correct sentence" : "Oración correcta"}
            placeholder="I can help you find the trail"
            error={questionErrors?.correctAnswer?.message}
          />
        )}
      />

      <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border px-3 py-2.5">
        <p className="text-xs text-muted">
          {en
            ? "The student will get these words shuffled:"
            : "El estudiante recibirá estas palabras desordenadas:"}
        </p>
        {previewWords.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {previewWords.map((word, wordIndex) => (
              <li
                key={`${word}-${wordIndex}`}
                className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {word}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs italic text-muted">
            {en
              ? "Type the sentence to preview its words."
              : "Escribe la oración para ver sus palabras."}
          </p>
        )}
      </div>
    </div>
  );
}
