"use client";

import { useState, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { Check, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { TRUE_FALSE_ANSWERS, type TrueFalseAnswer } from "@/types/question-type";

interface TrueFalseSwipeQuestionProps {
  /** Afirmación a evaluar (ya traducida para mostrar, si aplica). */
  statement: string;
  selected: TrueFalseAnswer | undefined;
  onAnswer: (answer: TrueFalseAnswer) => void;
}

/** Distancia (px) o velocidad (px/s) a partir de la cual el deslizamiento cuenta como respuesta. */
const SWIPE_DISTANCE_PX = 100;
const SWIPE_VELOCITY = 500;
const FLY_OUT_PX = 480;

/**
 * Verdadero / Falso estilo "Tinder": deslizar la tarjeta a la derecha si la
 * afirmación es correcta y a la izquierda si no. La tarjeta se inclina y
 * muestra el sello "TRUE"/"FALSE" mientras se arrastra; al soltar más allá
 * del umbral sale volando y regresa marcada con la respuesta (se puede
 * volver a deslizar para cambiarla).
 *
 * Los botones de abajo y las flechas ← → del teclado hacen lo mismo, para
 * mouse, teclado y lectores de pantalla. Con `prefers-reduced-motion` no hay
 * vuelo ni inclinación: la respuesta se marca directamente.
 */
export function TrueFalseSwipeQuestion({
  statement,
  selected,
  onAnswer,
}: TrueFalseSwipeQuestionProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const reduceMotion = useReducedMotion() ?? false;
  const [cardKey, setCardKey] = useState(0);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const trueStampOpacity = useTransform(x, [20, SWIPE_DISTANCE_PX], [0, 1]);
  const falseStampOpacity = useTransform(x, [-SWIPE_DISTANCE_PX, -20], [1, 0]);

  async function commit(answer: TrueFalseAnswer) {
    if (reduceMotion) {
      onAnswer(answer);
      return;
    }

    const direction = answer === TRUE_FALSE_ANSWERS.TRUE ? 1 : -1;
    await animate(x, direction * FLY_OUT_PX, { duration: 0.22, ease: "easeIn" });
    onAnswer(answer);
    x.set(0);
    // Nueva key: la tarjeta vuelve a entrar (con su animación de entrada) ya marcada.
    setCardKey((key) => key + 1);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_DISTANCE_PX || info.velocity.x > SWIPE_VELOCITY) {
      void commit(TRUE_FALSE_ANSWERS.TRUE);
    } else if (
      info.offset.x < -SWIPE_DISTANCE_PX ||
      info.velocity.x < -SWIPE_VELOCITY
    ) {
      void commit(TRUE_FALSE_ANSWERS.FALSE);
    } else {
      void animate(x, 0, { type: "spring", stiffness: 500, damping: 30 });
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      void commit(TRUE_FALSE_ANSWERS.TRUE);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      void commit(TRUE_FALSE_ANSWERS.FALSE);
    }
  }

  const isTrue = selected === TRUE_FALSE_ANSWERS.TRUE;
  const isFalse = selected === TRUE_FALSE_ANSWERS.FALSE;

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-center text-sm text-muted">
        {en
          ? "Swipe right if the statement is true, left if it's false."
          : "Desliza a la derecha si la afirmación es verdadera, a la izquierda si es falsa."}
      </p>

      <div className="relative w-full max-w-md overflow-hidden px-2 py-3">
        <motion.div
          key={cardKey}
          role="group"
          tabIndex={0}
          aria-label={
            en
              ? "Statement card. Use the left and right arrow keys to answer."
              : "Tarjeta de afirmación. Usa las flechas izquierda y derecha para responder."
          }
          onKeyDown={handleKeyDown}
          drag={reduceMotion ? false : "x"}
          dragElastic={0.7}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
          style={reduceMotion ? undefined : { x, rotate }}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={`relative flex min-h-48 cursor-grab touch-pan-y select-none active:cursor-grabbing flex-col items-center justify-center gap-3 rounded-3xl border-2 bg-surface p-6 text-center shadow-md outline-none focus-visible:ring-2 focus-visible:ring-accent sm:min-h-56 ${
            isTrue ? "border-success" : isFalse ? "border-danger" : "border-border"
          }`}
        >
          {/* Sellos que aparecen al arrastrar hacia cada lado. */}
          {!reduceMotion && (
            <>
              <motion.span
                aria-hidden="true"
                style={{ opacity: trueStampOpacity }}
                className="absolute left-4 top-4 -rotate-12 rounded-lg border-2 border-success px-2 py-0.5 text-sm font-extrabold tracking-wider text-success"
              >
                TRUE
              </motion.span>
              <motion.span
                aria-hidden="true"
                style={{ opacity: falseStampOpacity }}
                className="absolute right-4 top-4 rotate-12 rounded-lg border-2 border-danger px-2 py-0.5 text-sm font-extrabold tracking-wider text-danger"
              >
                FALSE
              </motion.span>
            </>
          )}

          <p className="text-lg font-semibold leading-snug text-foreground sm:text-xl">
            {statement}
          </p>

          {selected !== undefined && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                isTrue
                  ? "bg-success-soft text-success-soft-foreground"
                  : "bg-danger-soft text-danger-soft-foreground"
              }`}
            >
              {isTrue ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {en ? "Your answer: " : "Tu respuesta: "}
              {isTrue ? (en ? "True" : "Verdadero") : en ? "False" : "Falso"}
            </span>
          )}
        </motion.div>
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        <motion.button
          type="button"
          onClick={() => void commit(TRUE_FALSE_ANSWERS.FALSE)}
          whileTap={{ scale: 0.95 }}
          aria-pressed={isFalse}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
            isFalse
              ? "border-danger bg-danger-soft text-danger-soft-foreground"
              : "border-border bg-surface text-foreground hover:border-danger/60"
          }`}
        >
          <ThumbsDown className="h-4 w-4" aria-hidden="true" />
          {en ? "False" : "Falso"}
        </motion.button>
        <motion.button
          type="button"
          onClick={() => void commit(TRUE_FALSE_ANSWERS.TRUE)}
          whileTap={{ scale: 0.95 }}
          aria-pressed={isTrue}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
            isTrue
              ? "border-success bg-success-soft text-success-soft-foreground"
              : "border-border bg-surface text-foreground hover:border-success/60"
          }`}
        >
          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          {en ? "True" : "Verdadero"}
        </motion.button>
      </div>
    </div>
  );
}
