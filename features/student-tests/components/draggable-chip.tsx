"use client";

import type { Ref } from "react";
import { motion } from "framer-motion";
import { toViewportPoint, type Point } from "../utils/drag-drop";

/**
 * Un drag termina con un pointerup que el navegador también reporta como
 * click, y ese click puede caer sobre OTRA ficha (la que quedó debajo al
 * soltar). Por eso el momento del último drag es compartido entre todas las
 * fichas: cualquier click que llegue justo después de soltar se ignora. Con
 * un timestamp (en vez de un flag) un drag táctil que no genera click no
 * "se come" el siguiente toque.
 */
const CLICK_AFTER_DRAG_IGNORE_MS = 250;
let lastDragEndTimeStamp = Number.NEGATIVE_INFINITY;

interface DraggableChipProps {
  /** Para que Framer Motion anime la ficha al pasar de un contenedor a otro. */
  layoutId: string;
  label: string;
  ariaLabel: string;
  /** Tocar/click (o Enter/Espacio con teclado). */
  onTap: () => void;
  /** Se soltó tras arrastrar; recibe el punto (coordenadas de viewport). */
  onDrop: (point: Point) => void;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Ficha de palabra que se puede tocar o arrastrar (dedo o mouse, vía
 * gestos de Framer Motion sobre pointer events). Al soltarla vuelve a su
 * lugar y quien la usa decide qué hacer según dónde cayó (`onDrop`).
 * Compartida por "ordenar palabras" y "completar el espacio".
 */
export function DraggableChip({
  layoutId,
  label,
  ariaLabel,
  onTap,
  onDrop,
  className,
  ref,
}: DraggableChipProps) {
  return (
    <motion.button
      ref={ref}
      layoutId={layoutId}
      type="button"
      drag
      dragSnapToOrigin
      dragMomentum={false}
      dragElastic={0.9}
      whileDrag={{ scale: 1.08, zIndex: 50 }}
      whileTap={{ scale: 0.95 }}
      onDragEnd={(event, info) => {
        lastDragEndTimeStamp = event.timeStamp;
        onDrop(toViewportPoint(info));
      }}
      onClick={(event) => {
        if (event.timeStamp - lastDragEndTimeStamp < CLICK_AFTER_DRAG_IGNORE_MS) {
          return;
        }
        onTap();
      }}
      aria-label={ariaLabel}
      className={`relative cursor-grab touch-none select-none rounded-xl border-2 px-3 py-2 text-sm font-semibold shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing sm:text-base ${className ?? ""}`}
    >
      {label}
    </motion.button>
  );
}
