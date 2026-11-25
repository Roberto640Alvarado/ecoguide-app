"use client";

import { Controller } from "react-hook-form";
import { Check, X } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { TRUE_FALSE_ANSWERS } from "@/types/question-type";
import type { QuestionFieldsProps } from "../types/question-fields.types";

/** "Verdadero / Falso": el docente marca si la afirmación es correcta. */
export function TrueFalseFields({ control, index, questionErrors }: QuestionFieldsProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";

  const choices = [
    {
      value: TRUE_FALSE_ANSWERS.TRUE,
      label: en ? "True" : "Verdadero",
      icon: Check,
      selectedClass: "border-success bg-success-soft text-success-soft-foreground",
    },
    {
      value: TRUE_FALSE_ANSWERS.FALSE,
      label: en ? "False" : "Falso",
      icon: X,
      selectedClass: "border-danger bg-danger-soft text-danger-soft-foreground",
    },
  ];

  return (
    <Controller
      control={control}
      name={`questions.${index}.correctAnswer`}
      render={({ field }) => (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">
            {en ? "The statement is…" : "La afirmación es…"}
          </span>
          <div
            role="radiogroup"
            aria-label={en ? "Correct answer" : "Respuesta correcta"}
            className="grid grid-cols-2 gap-2"
          >
            {choices.map((choice) => {
              const isSelected = field.value === choice.value;
              const Icon = choice.icon;

              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => field.onChange(choice.value)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isSelected
                      ? choice.selectedClass
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {choice.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted">
            {en
              ? "The student swipes right for true and left for false."
              : "El estudiante desliza a la derecha si es verdadera y a la izquierda si es falsa."}
          </p>
          {questionErrors?.correctAnswer?.message && (
            <p className="text-xs text-danger">{questionErrors.correctAnswer.message}</p>
          )}
        </div>
      )}
    />
  );
}
