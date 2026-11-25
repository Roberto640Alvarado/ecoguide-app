"use client";

import { ListChecks, Shuffle, SquareDashed, ThumbsUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { QUESTION_TYPES, type QuestionType } from "@/types/question-type";

interface QuestionTypeOption {
  value: QuestionType;
  labelEn: string;
  labelEs: string;
  icon: LucideIcon;
}

const QUESTION_TYPE_OPTIONS: QuestionTypeOption[] = [
  {
    value: QUESTION_TYPES.MULTIPLE_CHOICE,
    labelEn: "Multiple choice",
    labelEs: "Opción múltiple",
    icon: ListChecks,
  },
  {
    value: QUESTION_TYPES.WORD_ORDER,
    labelEn: "Word order",
    labelEs: "Ordenar palabras",
    icon: Shuffle,
  },
  {
    value: QUESTION_TYPES.FILL_IN_BLANK,
    labelEn: "Fill in the blank",
    labelEs: "Completar espacio",
    icon: SquareDashed,
  },
  {
    value: QUESTION_TYPES.TRUE_FALSE,
    labelEn: "True / False",
    labelEs: "Verdadero / Falso",
    icon: ThumbsUp,
  },
];

interface QuestionTypeSelectorProps {
  value: QuestionType;
  onChange: (type: QuestionType) => void;
}

/** Control segmentado (radiogroup) para elegir el tipo de una pregunta. */
export function QuestionTypeSelector({ value, onChange }: QuestionTypeSelectorProps) {
  const language = useLanguageStore((state) => state.language);

  return (
    <div
      role="radiogroup"
      aria-label={language === "en" ? "Question type" : "Tipo de pregunta"}
      className="grid grid-cols-2 gap-1 rounded-xl bg-default-soft p-1 lg:grid-cols-4"
    >
      {QUESTION_TYPE_OPTIONS.map((option) => {
        const isSelected = option.value === value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              isSelected
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {language === "en" ? option.labelEn : option.labelEs}
            </span>
          </button>
        );
      })}
    </div>
  );
}
