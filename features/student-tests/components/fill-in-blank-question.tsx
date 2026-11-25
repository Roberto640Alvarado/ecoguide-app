"use client";

import { useRef } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useLanguageStore } from "@/store/language-store";
import { splitAroundBlank } from "@/lib/utils/sentence";
import { isPointInside, type Point } from "../utils/drag-drop";
import { DraggableChip } from "./draggable-chip";

interface FillInBlankQuestionProps {
  questionId: string;
  /** Oración con un único espacio "___". */
  sentence: string;
  /** Fichas para completar el espacio. */
  options: string[];
  /** Ficha elegida (texto original), o undefined si el espacio está vacío. */
  selected: string | undefined;
  onSelect: (option: string | undefined) => void;
}

const chipTransition = { type: "spring" as const, stiffness: 520, damping: 34 };

/**
 * "Completar el espacio": la oración con un hueco y las opciones como
 * fichas. Tocar una ficha la coloca en el hueco (si ya había otra, regresa
 * al banco); tocar la ficha del hueco la devuelve. También se pueden
 * arrastrar con el dedo o el mouse: soltarla sobre el hueco la coloca, y
 * sacar la del hueco hacia el banco la quita.
 *
 * Elegir una ficha ya cuenta como respuesta (igual que opción múltiple); la
 * calificación la hace el backend al enviar el examen.
 */
export function FillInBlankQuestion({
  questionId,
  sentence,
  options,
  selected,
  onSelect,
}: FillInBlankQuestionProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const slotRef = useRef<HTMLSpanElement>(null);
  const bankRef = useRef<HTMLDivElement>(null);

  const selectedIndex = selected === undefined ? -1 : options.indexOf(selected);
  // Si la oración llegara sin un único "___", el hueco se muestra al final.
  const parts = splitAroundBlank(sentence) ?? { before: `${sentence} `, after: "" };

  function handleBankDrop(option: string, point: Point) {
    if (isPointInside(slotRef.current, point)) {
      onSelect(option);
    }
  }

  function handleSlotDrop(point: Point) {
    if (isPointInside(bankRef.current, point)) {
      onSelect(undefined);
    }
  }

  return (
    <MotionConfig reducedMotion="user" transition={chipTransition}>
      <LayoutGroup id={`fill-blank-${questionId}`}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            {en
              ? "Drag or tap the word that completes the sentence."
              : "Arrastra o toca la palabra que completa la oración."}
          </p>

          <p className="text-lg font-semibold leading-[2.6rem] text-foreground sm:text-xl sm:leading-[3rem]">
            {parts.before}
            <span
              ref={slotRef}
              role="group"
              aria-label={en ? "Blank" : "Espacio"}
              className={`mx-1 inline-flex min-h-10 min-w-20 items-center sm:min-h-11 sm:min-w-24 justify-center rounded-xl border-2 border-dashed px-1 align-middle transition-colors ${
                selected !== undefined
                  ? "border-accent bg-accent-soft/30"
                  : "border-border bg-layer"
              }`}
            >
              {selected !== undefined ? (
                <DraggableChip
                  // La key cambia con la ficha: si solo cambiara el layoutId
                  // sobre el mismo elemento, Framer Motion no completa la
                  // animación de la ficha nueva hacia el espacio.
                  key={`option-${selectedIndex}`}
                  layoutId={`option-${selectedIndex}`}
                  label={selected}
                  onTap={() => onSelect(undefined)}
                  onDrop={handleSlotDrop}
                  ariaLabel={
                    en ? `Remove "${selected}" from the blank` : `Quitar "${selected}" del espacio`
                  }
                  className="border-accent bg-accent text-accent-foreground"
                />
              ) : (
                <span className="px-2 text-sm font-medium text-muted" aria-hidden="true">
                  ?
                </span>
              )}
            </span>
            {parts.after}
          </p>

          <div
            ref={bankRef}
            role="group"
            aria-label={en ? "Word options" : "Opciones de palabras"}
            className="flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-2xl bg-surface-secondary/60 p-3"
          >
            {options.map((option, index) =>
              index === selectedIndex ? null : (
                <DraggableChip
                  key={`${option}-${index}`}
                  layoutId={`option-${index}`}
                  label={option}
                  onTap={() => onSelect(option)}
                  onDrop={(point) => handleBankDrop(option, point)}
                  ariaLabel={
                    en ? `Put "${option}" in the blank` : `Poner "${option}" en el espacio`
                  }
                  className="border-border bg-surface text-foreground hover:border-accent/60"
                />
              ),
            )}
          </div>

          <AnimatePresence initial={false}>
            {selected !== undefined && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-muted"
              >
                {en
                  ? "Tap the word in the blank to change it."
                  : "Toca la palabra del espacio para cambiarla."}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
