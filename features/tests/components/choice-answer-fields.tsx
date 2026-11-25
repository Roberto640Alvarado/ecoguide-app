"use client";

import { Controller, useWatch } from "react-hook-form";
import { OptionsListField } from "@/components/ui/options-list-field";
import { useLanguageStore } from "@/store/language-store";
import type { QuestionFieldsProps } from "../types/question-fields.types";

const selectClassName =
  "py-2.5 sm:py-3 px-4 block w-full bg-layer border border-layer-line rounded-lg sm:text-sm text-foreground focus:outline-hidden focus:border-primary-focus focus:ring-1 focus:ring-primary-focus disabled:opacity-50 disabled:pointer-events-none";

interface ChoiceAnswerFieldsProps extends QuestionFieldsProps {
  /** En "completar el espacio" las opciones son las fichas que el estudiante arrastra al hueco. */
  isFillInBlank: boolean;
}

/**
 * Opciones + <select> de respuesta correcta. Lo comparten "opción múltiple"
 * y "completar el espacio" (mismas reglas en la API: al menos 2 opciones y
 * la respuesta correcta debe ser una de ellas).
 */
export function ChoiceAnswerFields({
  control,
  index,
  questionErrors,
  isFillInBlank,
}: ChoiceAnswerFieldsProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const currentOptions = (
    useWatch({ control, name: `questions.${index}.options` }) ?? []
  ).filter((option) => option.trim().length > 0);

  return (
    <>
      <Controller
        control={control}
        name={`questions.${index}.options`}
        render={({ field }) => (
          <OptionsListField
            options={field.value ?? []}
            onChange={field.onChange}
            error={
              typeof questionErrors?.options?.message === "string"
                ? questionErrors.options.message
                : undefined
            }
            label={
              isFillInBlank
                ? en
                  ? "Word chips (e.g. feed, food, eat)"
                  : "Fichas (ej. feed, food, eat)"
                : en
                  ? "Options"
                  : "Opciones"
            }
          />
        )}
      />

      <Controller
        control={control}
        name={`questions.${index}.correctAnswer`}
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">
              {isFillInBlank
                ? en
                  ? "Chip that completes the blank"
                  : "Ficha que completa el espacio"
                : en
                  ? "Correct answer"
                  : "Respuesta correcta"}
            </label>
            <select {...field} className={selectClassName}>
              <option value="">
                {en ? "Select the correct option" : "Selecciona la opción correcta"}
              </option>
              {currentOptions.map((option, optionIndex) => (
                <option key={optionIndex} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {questionErrors?.correctAnswer?.message && (
              <p className="text-xs text-danger">
                {questionErrors.correctAnswer.message}
              </p>
            )}
          </div>
        )}
      />
    </>
  );
}
