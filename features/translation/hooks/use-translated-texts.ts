"use client";

import { useQuery } from "@tanstack/react-query";
import { useLanguageStore } from "@/store/language-store";
import { translateBatch } from "../api/translation.api";
import type {
  TranslationLanguage,
  TranslationSourceLanguage,
} from "../types/translation.types";

interface UseTranslatedTextsOptions {
  /** Ver TranslationSourceLanguage. Por defecto "es". */
  sourceLanguage?: TranslationSourceLanguage;
}

/**
 * Traduce un lote de textos dinámicos (contenido escrito por el docente, o
 * generado por IA) al idioma seleccionado en el botón de idioma. El texto
 * estático de la UI ya está traducido a mano en cada componente — esto es
 * solo para lo que viene de la base de datos o de una respuesta de IA.
 *
 * - sourceLanguage "es" (por defecto): el contenido se asume escrito en
 *   español; en modo "es" no se traduce nada (passthrough, sin request) y en
 *   modo "en" se pide la traducción a inglés.
 * - sourceLanguage "auto": el idioma original es desconocido (feedback de
 *   IA), así que siempre se pide al idioma activo. La API detecta el idioma
 *   de origen y, si coincide con el de destino, devuelve el texto original.
 *
 * Las traducciones se cachean en el backend y en React Query. Mientras la
 * traducción no llega, o si la llamada falla, se muestra el texto original
 * para no dejar un hueco en la UI.
 *
 * Devuelve siempre la misma cantidad de strings que la entrada, en el mismo
 * orden.
 */
export function useTranslatedTexts(
  texts: string[],
  { sourceLanguage = "es" }: UseTranslatedTextsOptions = {},
): string[] {
  const language = useLanguageStore((state) => state.language);
  const targetLanguage: TranslationLanguage = language === "en" ? "EN" : "ES";
  const hasContent = texts.some((text) => text.trim().length > 0);
  const shouldTranslate =
    hasContent && (sourceLanguage === "auto" || language === "en");

  const { data } = useQuery({
    queryKey: ["translation", "batch", targetLanguage, texts],
    queryFn: () => translateBatch(texts, targetLanguage),
    enabled: shouldTranslate,
    staleTime: Infinity,
  });

  if (!shouldTranslate) return texts;

  return data?.translations ?? texts;
}

/** Variante para un solo texto — ver useTranslatedTexts. */
export function useTranslatedText(
  text: string,
  options?: UseTranslatedTextsOptions,
): string {
  return useTranslatedTexts([text], options)[0];
}

/**
 * Texto generado por IA (ej. feedback de la conversación o de speaking) en
 * idioma desconocido: se muestra en el idioma seleccionado, o tal cual si
 * ya estaba en ese idioma.
 */
export function useAutoTranslatedText(text: string): string {
  return useTranslatedText(text, { sourceLanguage: "auto" });
}
