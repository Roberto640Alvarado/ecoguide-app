"use client";

import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from "react-hook-form";
import { Button } from "@heroui/react";
import { Plus, SquareDashed, Trash2 } from "lucide-react";
import { TextField } from "@/components/ui/text-field";
import { SingleImageUploader } from "@/components/ui/single-image-uploader";
import { useLanguageStore } from "@/store/language-store";
import {
  QUESTION_TYPES,
  QUESTION_TYPES_WITH_OPTIONS,
  type QuestionType,
} from "@/types/question-type";
import { BLANK_PLACEHOLDER, countBlanks } from "@/lib/utils/sentence";
import { useUploadTestQuestionImage } from "../hooks/use-upload-test-question-image";
import type {
  QuestionFormValues,
  TestFormValues,
} from "../schemas/test.schema";
import { QuestionTypeSelector } from "./question-type-selector";
import { ChoiceAnswerFields } from "./choice-answer-fields";
import { WordOrderFields } from "./word-order-fields";
import { TrueFalseFields } from "./true-false-fields";
import { FillInBlankPreview } from "./fill-in-blank-preview";

interface QuestionBuilderProps {
  control: Control<TestFormValues>;
  errors: FieldErrors<TestFormValues>;
  setValue: UseFormSetValue<TestFormValues>;
}

export const EMPTY_QUESTION: QuestionFormValues = {
  type: QUESTION_TYPES.MULTIPLE_CHOICE,
  question: "",
  imageUrl: null,
  options: ["", ""],
  correctAnswer: "",
  score: 1,
};

interface QuestionTextCopy {
  labelEn: string;
  labelEs: string;
  placeholderEn: string;
  placeholderEs: string;
}

/** Etiqueta y ejemplo del enunciado según el tipo de pregunta. */
const QUESTION_TEXT_COPY: Record<QuestionType, QuestionTextCopy> = {
  [QUESTION_TYPES.MULTIPLE_CHOICE]: {
    labelEn: "Question text",
    labelEs: "Texto de la pregunta",
    placeholderEn: "Which animal is endemic to this area?",
    placeholderEs: "¿Qué animal es endémico de esta área?",
  },
  [QUESTION_TYPES.WORD_ORDER]: {
    labelEn: "Situation",
    labelEs: "Situación o enunciado",
    placeholderEn: "A tourist says: 'Excuse me, I am lost. Can you help me?'",
    placeholderEs: "A tourist says: 'Excuse me, I am lost. Can you help me?'",
  },
  [QUESTION_TYPES.FILL_IN_BLANK]: {
    labelEn: "Sentence with a blank (___)",
    labelEs: "Oración con el espacio (___)",
    placeholderEn: "Please don't ___ the animals.",
    placeholderEs: "Please don't ___ the animals.",
  },
  [QUESTION_TYPES.TRUE_FALSE]: {
    labelEn: "Statement",
    labelEs: "Afirmación",
    placeholderEn: "'Stay on the trail' is a safety instruction.",
    placeholderEs: "'Stay on the trail' is a safety instruction.",
  },
};

interface QuestionCardProps {
  control: Control<TestFormValues>;
  index: number;
  errors: FieldErrors<TestFormValues>;
  setValue: UseFormSetValue<TestFormValues>;
  onRemove: () => void;
  showRemove: boolean;
}

/**
 * Fila individual de pregunta. Vive en su propio componente (en vez de un
 * .map inline en QuestionBuilder) porque necesita useWatch sobre sus propios
 * campos para reaccionar en vivo mientras el docente escribe — useWatch solo
 * puede llamarse en el nivel superior de un componente.
 *
 * Campos comunes: tipo, enunciado, imagen y puntaje. Los propios de cada
 * tipo viven en su componente:
 * - Opción múltiple y completar el espacio: ChoiceAnswerFields.
 * - Ordenar palabras: WordOrderFields.
 * - Verdadero / Falso: TrueFalseFields.
 */
function QuestionCard({
  control,
  index,
  errors,
  setValue,
  onRemove,
  showRemove,
}: QuestionCardProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const uploadImage = useUploadTestQuestionImage();
  const questionErrors = errors.questions?.[index];
  const questionType =
    useWatch({ control, name: `questions.${index}.type` }) ??
    QUESTION_TYPES.MULTIPLE_CHOICE;
  const questionText =
    useWatch({ control, name: `questions.${index}.question` }) ?? "";
  const textCopy = QUESTION_TEXT_COPY[questionType];
  const hasOptions = QUESTION_TYPES_WITH_OPTIONS.includes(questionType);
  const isFillInBlank = questionType === QUESTION_TYPES.FILL_IN_BLANK;
  const fieldProps = { control, index, questionErrors };

  /**
   * `correctAnswer` significa cosas distintas según el tipo (opción elegida,
   * oración completa o "true"/"false"), así que se limpia al cambiar de
   * tipo. Las `options` se conservan para no perderlas si el docente regresa
   * a un tipo con opciones (la API las ignora en los demás).
   */
  function handleTypeChange(nextType: QuestionType) {
    if (nextType === questionType) return;

    setValue(`questions.${index}.type`, nextType, { shouldDirty: true });
    setValue(`questions.${index}.correctAnswer`, "", { shouldDirty: true });
  }

  function handleInsertBlank() {
    const separator = questionText.length === 0 || questionText.endsWith(" ") ? "" : " ";

    setValue(
      `questions.${index}.question`,
      `${questionText}${separator}${BLANK_PLACEHOLDER} `,
      { shouldDirty: true, shouldValidate: true },
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-layer p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold text-foreground">
          {en ? "Question" : "Pregunta"} {index + 1}
        </h3>
        {showRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onPress={onRemove}
            aria-label={en ? "Remove question" : "Eliminar pregunta"}
          >
            <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
          </Button>
        )}
      </div>

      <QuestionTypeSelector value={questionType} onChange={handleTypeChange} />

      <div className="flex flex-col gap-2">
        <Controller
          control={control}
          name={`questions.${index}.question`}
          render={({ field }) => (
            <TextField
              {...field}
              label={en ? textCopy.labelEn : textCopy.labelEs}
              placeholder={en ? textCopy.placeholderEn : textCopy.placeholderEs}
              error={questionErrors?.question?.message}
            />
          )}
        />
        {isFillInBlank && (
          <button
            type="button"
            onClick={handleInsertBlank}
            disabled={countBlanks(questionText) > 0}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40"
          >
            <SquareDashed className="h-3.5 w-3.5" aria-hidden="true" />
            {en ? "Insert blank ___" : "Insertar espacio ___"}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">
          {en ? "Image" : "Imagen"}
        </span>
        <Controller
          control={control}
          name={`questions.${index}.imageUrl`}
          render={({ field }) => (
            <SingleImageUploader
              image={field.value ?? undefined}
              // Al quitar la imagen se guarda `null` (ver test.schema.ts).
              onChange={(image) => field.onChange(image ?? null)}
              error={questionErrors?.imageUrl?.message}
              isUploading={uploadImage.isPending}
              onUpload={(file, onUploaded) =>
                uploadImage.mutate(file, {
                  onSuccess: ({ url }) => onUploaded(url),
                })
              }
            />
          )}
        />
      </div>

      {hasOptions && (
        <ChoiceAnswerFields {...fieldProps} isFillInBlank={isFillInBlank} />
      )}
      {isFillInBlank && <FillInBlankPreview control={control} index={index} />}
      {questionType === QUESTION_TYPES.WORD_ORDER && <WordOrderFields {...fieldProps} />}
      {questionType === QUESTION_TYPES.TRUE_FALSE && <TrueFalseFields {...fieldProps} />}

      <div className="sm:max-w-[50%]">
        <Controller
          control={control}
          name={`questions.${index}.score`}
          render={({ field }) => (
            <TextField
              type="number"
              step={1}
              min={1}
              value={Number.isNaN(field.value) ? "" : field.value}
              onChange={(e) => field.onChange(e.target.valueAsNumber)}
              onBlur={field.onBlur}
              label={en ? "Points" : "Puntaje"}
              error={questionErrors?.score?.message}
            />
          )}
        />
      </div>
    </div>
  );
}

/**
 * Cada pregunta es un objeto (type/question/imageUrl/options/correctAnswer/
 * score) que necesita su propio registro independiente en el form, así que el arreglo
 * `questions` usa useFieldArray (a diferencia de `options`, un arreglo de
 * strings dentro de cada pregunta, que sigue el patrón de arreglo plano de
 * OptionsListField).
 */
export function QuestionBuilder({
  control,
  errors,
  setValue,
}: QuestionBuilderProps) {
  const language = useLanguageStore((state) => state.language);
  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => (
        <QuestionCard
          key={field.id}
          control={control}
          index={index}
          errors={errors}
          setValue={setValue}
          onRemove={() => remove(index)}
          showRemove={fields.length > 1}
        />
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onPress={() => append(EMPTY_QUESTION)}
        className="self-start"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        {language === "en" ? "Add question" : "Agregar pregunta"}
      </Button>
    </div>
  );
}
