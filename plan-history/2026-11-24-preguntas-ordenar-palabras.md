# Preguntas de "Ordenar palabras" en Tests

## Objetivo

Agregar un segundo tipo de pregunta a las evaluaciones: además de opción
múltiple, preguntas en las que el estudiante arma la oración correcta
tocando o arrastrando palabras (ej. situación de guía turístico → "I can
help you find the trail"). Un mismo examen puede mezclar ambos tipos y la
calificación se hace siempre en el backend.

## Cambios realizados

### ecoguide-api

- `prisma/schema.prisma`: enum `QuestionType` (`MULTIPLE_CHOICE`,
  `WORD_ORDER`); en `Question` se agregan `type` (con
  `@default(MULTIPLE_CHOICE)`) e `imageUrl` opcional; en `Answer`,
  `correctSentence` opcional (snapshot de la oración correcta al calificar).
- `src/tests/utils/word-order.util.ts` (nuevo): normalizar, dividir en
  palabras y desordenar (Fisher–Yates con `crypto.randomInt`, nunca
  devuelve el orden correcto si hay uno distinto posible).
- `CreateQuestionDto`: `type` e `imageUrl` opcionales; `options` solo se
  valida en `MULTIPLE_CHOICE` (`@ValidateIf`).
- `TestsService`: validación por tipo (WORD_ORDER: 2–25 palabras) y
  `toQuestionData` normaliza la oración y guarda `options` vacío.
- `StudentTestsService`: `getConfig` envía `words` desordenadas en cada
  petición (sin `correctAnswer`); `gradeAnswers` compara palabra por
  palabra (sin distinguir mayúsculas ni espacios) y guarda
  `correctSentence` para WORD_ORDER.
- Docs: `type`/`imageUrl` en `QuestionResponseDoc`, `StudentQuestionDoc`
  (+ `words`) y `TeacherAnswerResponseDoc`; `correctSentence` en
  `AnswerResponseDoc`.

### ecoguide-app

- `types/question-type.ts` y `lib/utils/sentence.ts` (nuevos, compartidos
  entre `tests` y `student-tests`).
- `components/ui/single-image-uploader.tsx` (nuevo): UI del uploader de una
  imagen, extraída de `FlashCardImageUploader` (que ahora la reutiliza) y
  usada también por las preguntas del examen (carpeta `tests`).
- `question-builder.tsx`: selector de tipo por pregunta (Opción múltiple /
  Ordenar palabras), imagen opcional, campo "Oración correcta" con vista
  previa de las palabras.
- `test.schema.ts`: `type` e `imageUrl`; superRefine por tipo con los mismos
  límites y mensajes que la API.
- `word-order-question.tsx` (nuevo): banco de palabras + "Your sentence";
  tocar para mover, arrastrar (pointer events, sirve con dedo y mouse) para
  insertar en una posición, reordenar o devolver al banco; Reset y Check
  sentence. Animaciones de layout con Framer Motion bajo
  `MotionConfig reducedMotion="user"`.
- `test-taker.tsx`: muestra la imagen de la pregunta y, en WORD_ORDER, el
  componente anterior; conserva la oración en construcción al navegar.
- `test-results.tsx`: en WORD_ORDER muestra la oración del estudiante (con
  las palabras fuera de lugar tachadas) junto a la correcta.
- Página de examen del docente: mapea `type`/`imageUrl` al editar.

## Razones del cambio

- Practicar estructura de oraciones en inglés aplicado al guiado turístico,
  no solo reconocimiento de opciones.
- La oración correcta nunca viaja al cliente antes de calificar: se
  envían las palabras ya desordenadas y la calificación es del backend.
- `@default(MULTIPLE_CHOICE)` y `type` opcional en el DTO mantienen
  compatibles los exámenes y clientes existentes.

## Resultado final

El docente puede crear preguntas de ordenar palabras (con imagen opcional)
y combinarlas con opción múltiple. El estudiante las resuelve tocando o
arrastrando en celular y desktop, y en los resultados ve su oración junto a
la correcta. "Check sentence" guarda la oración (no revela si es correcta
antes de enviar, para no filtrar la respuesta).
