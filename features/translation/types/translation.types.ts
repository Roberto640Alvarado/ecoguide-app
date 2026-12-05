export type TranslationLanguage = "EN" | "ES";

/**
 * Idioma en el que está escrito originalmente el texto a traducir:
 * - "es": contenido escrito por el docente (siempre en español) — en modo
 *   español no se traduce nada.
 * - "auto": contenido generado por IA (ej. feedback), que puede venir en
 *   inglés o en español — siempre se pide al idioma seleccionado y la API
 *   devuelve el texto original si ya estaba en ese idioma.
 */
export type TranslationSourceLanguage = "es" | "auto";
