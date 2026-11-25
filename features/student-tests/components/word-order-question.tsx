"use client";

import { useRef } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { CheckCheck, CircleCheck, RotateCcw } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { isPointInside, type Point } from "../utils/drag-drop";
import { DraggableChip } from "./draggable-chip";

interface WordOrderQuestionProps {
  questionId: string;
  /** Palabras ya desordenadas por la API. Cada ficha se identifica por su índice aquí (soporta palabras repetidas). */
  words: string[];
  /** Índices de `words` colocados en la oración, en el orden elegido. */
  arrangement: number[];
  /** true cuando el estudiante ya verificó (guardó) esta oración. */
  isChecked: boolean;
  onArrangementChange: (arrangement: number[]) => void;
  onCheck: () => void;
  onReset: () => void;
}

const chipTransition = { type: "spring" as const, stiffness: 520, damping: 34 };

/**
 * Pregunta de "ordenar palabras": el estudiante arma la oración moviendo
 * fichas entre el banco y el área "Your sentence".
 *
 * - Tocar/click: una ficha del banco se agrega al final de la oración; una
 *   ficha de la oración regresa al banco. Funciona igual con teclado
 *   (son <button>).
 * - Arrastrar (dedo o mouse, vía gestos de Framer Motion basados en pointer
 *   events): soltar una ficha del banco sobre la oración la inserta en esa
 *   posición; arrastrarla dentro de la oración la reordena; soltarla sobre
 *   el banco la devuelve.
 * - "Check sentence" no revela si es correcta (la respuesta correcta nunca
 *   llega al cliente y la calificación es solo del backend): guarda la
 *   oración como respuesta de esta pregunta. Cualquier cambio posterior la
 *   vuelve a dejar sin verificar.
 *
 * Las animaciones de layout respetan `prefers-reduced-motion` vía
 * MotionConfig reducedMotion="user".
 */
export function WordOrderQuestion({
  questionId,
  words,
  arrangement,
  isChecked,
  onArrangementChange,
  onCheck,
  onReset,
}: WordOrderQuestionProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const sentenceRef = useRef<HTMLDivElement>(null);
  const bankRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<number, HTMLElement>());
  const placed = new Set(arrangement);
  const bank = words.map((_, index) => index).filter((index) => !placed.has(index));
  const isComplete = arrangement.length === words.length;
  const builtSentence = arrangement.map((index) => words[index]).join(" ");

  /** Posición de inserción en la oración (sin contar la ficha arrastrada) según dónde se soltó. */
  function getInsertIndex(point: Point, excludeToken?: number): number {
    const others = arrangement.filter((token) => token !== excludeToken);

    for (let position = 0; position < others.length; position++) {
      const element = chipRefs.current.get(others[position]);
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      const isRowAbove = point.y < rect.top;
      const isSameRowBefore =
        point.y >= rect.top &&
        point.y <= rect.bottom &&
        point.x < rect.left + rect.width / 2;

      if (isRowAbove || isSameRowBefore) {
        return position;
      }
    }

    return others.length;
  }

  function placeWord(token: number, position?: number) {
    const next = arrangement.filter((item) => item !== token);
    next.splice(position ?? next.length, 0, token);
    onArrangementChange(next);
  }

  function returnWord(token: number) {
    onArrangementChange(arrangement.filter((item) => item !== token));
  }

  function handleBankDrop(token: number, point: Point) {
    if (isPointInside(sentenceRef.current, point)) {
      placeWord(token, getInsertIndex(point));
    }
  }

  function handleSentenceDrop(token: number, point: Point) {
    if (isPointInside(bankRef.current, point)) {
      returnWord(token);
    } else if (isPointInside(sentenceRef.current, point)) {
      placeWord(token, getInsertIndex(point, token));
    }
  }

  return (
    <MotionConfig reducedMotion="user" transition={chipTransition}>
      <LayoutGroup id={`word-order-${questionId}`}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            {en
              ? "Arrange the words to create a helpful response."
              : "Ordena las palabras para formar una respuesta adecuada."}
          </p>

          {/* Oración en construcción (zona de soltar) */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              {en ? "Your sentence" : "Tu oración"}
            </span>
            <div
              ref={sentenceRef}
              role="group"
              aria-label={en ? "Your sentence" : "Tu oración"}
              className={`flex min-h-16 flex-wrap content-start items-center gap-2 rounded-2xl border-2 border-dashed p-3 transition-colors ${
                isChecked
                  ? "border-success bg-success-soft/40"
                  : arrangement.length > 0
                    ? "border-accent/60 bg-accent-soft/20"
                    : "border-border bg-layer"
              }`}
            >
              {arrangement.length === 0 && (
                <span className="px-1 text-sm text-muted">
                  {en
                    ? "Tap or drag the words here"
                    : "Toca o arrastra las palabras aquí"}
                </span>
              )}

              {arrangement.map((token) => (
                <DraggableChip
                  key={token}
                  layoutId={`word-${token}`}
                  ref={(element: HTMLButtonElement | null) => {
                    if (element) chipRefs.current.set(token, element);
                    else chipRefs.current.delete(token);
                  }}
                  label={words[token]}
                  onTap={() => returnWord(token)}
                  onDrop={(point) => handleSentenceDrop(token, point)}
                  ariaLabel={
                    en
                      ? `Remove "${words[token]}" from the sentence`
                      : `Quitar "${words[token]}" de la oración`
                  }
                  className="border-accent bg-accent text-accent-foreground"
                />
              ))}
            </div>
          </div>

          {/* Banco de palabras */}
          <div
            ref={bankRef}
            role="group"
            aria-label={en ? "Word bank" : "Banco de palabras"}
            className="flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-2xl bg-surface-secondary/60 p-3"
          >
            {bank.length === 0 ? (
              <span className="text-xs text-muted">
                {en ? "All words used" : "Usaste todas las palabras"}
              </span>
            ) : (
              bank.map((token) => (
                <DraggableChip
                  key={token}
                  layoutId={`word-${token}`}
                  label={words[token]}
                  onTap={() => placeWord(token)}
                  onDrop={(point) => handleBankDrop(token, point)}
                  ariaLabel={
                    en
                      ? `Add "${words[token]}" to the sentence`
                      : `Agregar "${words[token]}" a la oración`
                  }
                  className="border-border bg-surface text-foreground hover:border-accent/60"
                />
              ))
            )}
          </div>

          <p className="sr-only" aria-live="polite">
            {builtSentence}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <AnimatePresence mode="wait" initial={false}>
              {isChecked ? (
                <motion.span
                  key="checked"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-success"
                >
                  <CircleCheck className="h-4 w-4" aria-hidden="true" />
                  {en
                    ? "Sentence saved. It will be graded when you submit."
                    : "Oración guardada. Se calificará al enviar el examen."}
                </motion.span>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-muted"
                >
                  {isComplete
                    ? en
                      ? "Ready! Check your sentence to save it."
                      : "¡Listo! Verifica tu oración para guardarla."
                    : en
                      ? "Use every word to check your sentence."
                      : "Usa todas las palabras para verificar tu oración."}
                </motion.span>
              )}
            </AnimatePresence>

            <div className="flex gap-2">
              <motion.button
                type="button"
                onClick={onReset}
                disabled={arrangement.length === 0}
                whileTap={{ scale: 0.96 }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-layer-hover disabled:pointer-events-none disabled:opacity-40 sm:flex-none"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </motion.button>
              <motion.button
                type="button"
                onClick={onCheck}
                disabled={!isComplete || isChecked}
                whileTap={{ scale: 0.96 }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-40 sm:flex-none"
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                Check sentence
              </motion.button>
            </div>
          </div>
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
