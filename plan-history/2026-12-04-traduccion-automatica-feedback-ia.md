# Traducción automática del feedback de IA

## Objetivo

Que la retroalimentación generada por IA (feedback de la conversación con el chatbot y feedback de la práctica de speaking) se muestre en el idioma seleccionado con el botón de idioma, sin importar en qué idioma la devolvió la IA:

- Feedback en inglés + botón EN → original. Botón ES → traducido a español.
- Feedback en español + botón ES → original. Botón EN → traducido a inglés.

## Cambios realizados

- `features/translation/types/translation.types.ts`: nuevo tipo `TranslationSourceLanguage` (`"es" | "auto"`).
- `features/translation/hooks/use-translated-texts.ts`: opción `sourceLanguage`. En `"auto"` siempre se pide la traducción al idioma activo (EN o ES). Nuevo hook `useAutoTranslatedText`. La query key ahora incluye el idioma de destino.
- `features/translation/components/auto-translated-text.tsx`: componente para usar dentro de listas.
- Feedback mostrado con traducción automática en: `chat-window.tsx`, `speaking-feedback-card.tsx`, `speaking-history-list.tsx`, `teacher-chatbot-conversations.tsx` y `teacher-speaking-attempts.tsx`.
- API (`ecoguide-api`): `DeepLTranslationService` devuelve el texto original cuando el idioma detectado por DeepL coincide con el de destino.

## Razones del cambio

El hook asumía que todo el contenido dinámico estaba en español, así que un feedback en inglés nunca se traducía a español. El contenido del docente sigue usando el comportamiento anterior (`sourceLanguage: "es"`).

## Resultado final

Ambos feedback se muestran en el idioma elegido y, si ya están en ese idioma, se muestra el texto original sin modificar. Las traducciones quedan cacheadas en `translation_cache` y en React Query.
