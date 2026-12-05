"use client";

import { useAutoTranslatedText } from "../hooks/use-translated-texts";

interface AutoTranslatedTextProps {
  text: string;
  className?: string;
}

/**
 * Párrafo con texto generado por IA mostrado en el idioma seleccionado
 * (ver useAutoTranslatedText). Útil dentro de listas, donde no se puede
 * llamar al hook por cada elemento del map.
 */
export function AutoTranslatedText({ text, className }: AutoTranslatedTextProps) {
  const translated = useAutoTranslatedText(text);

  return <p className={className}>{translated}</p>;
}
