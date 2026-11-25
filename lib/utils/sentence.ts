/**
 * Divide una oración en palabras igual que la API
 * (`splitSentenceIntoWords` en ecoguide-api): recorta, colapsa espacios y
 * separa por espacio. La puntuación queda pegada a su palabra.
 */
export function splitSentenceIntoWords(sentence: string): string[] {
  const normalized = sentence.trim().replace(/\s+/g, " ");

  return normalized.length > 0 ? normalized.split(" ") : [];
}

/**
 * Marca del espacio en preguntas de "completar el espacio": tres o más
 * guiones bajos seguidos (misma regla que FILL_IN_BLANK_MARKER en la API).
 */
const BLANK_MARKER = /_{3,}/;
const BLANK_MARKER_GLOBAL = /_{3,}/g;

/** Texto que se inserta al usar el botón "Insertar espacio". */
export const BLANK_PLACEHOLDER = "___";

export function countBlanks(text: string): number {
  return text.match(BLANK_MARKER_GLOBAL)?.length ?? 0;
}

/**
 * Parte la oración en lo que va antes y después del espacio. Devuelve null
 * si no tiene exactamente un espacio.
 */
export function splitAroundBlank(
  text: string,
): { before: string; after: string } | null {
  if (countBlanks(text) !== 1) return null;

  const match = BLANK_MARKER.exec(text);
  if (!match) return null;

  return {
    before: text.slice(0, match.index),
    after: text.slice(match.index + match[0].length),
  };
}
