# Preguntas "Completar el espacio" y "Verdadero / Falso" (deslizar) en Tests

## Objetivo

Agregar dos tipos de pregunta más a las evaluaciones, combinables con
opción múltiple y ordenar palabras:

- **Completar el espacio** (`FILL_IN_BLANK`): una oración con un hueco y
  opciones en fichas para arrastrar o tocar. Ej.: "Please don't ___ the
  animals." → `feed` / `food` / `eat`.
- **Verdadero / Falso** (`TRUE_FALSE`): tarjeta tipo "Tinder"; se desliza a
  la derecha si la afirmación es correcta y a la izquierda si no.

## Cambios realizados

### ecoguide-api

- `QuestionType` suma `FILL_IN_BLANK` y `TRUE_FALSE`.
- `src/tests/utils/question-rules.util.ts` (nuevo): marca del espacio
  (`___`, tres o más guiones bajos), `countBlanks`, respuestas de V/F.
- `CreateQuestionDto`: `options` se valida en `MULTIPLE_CHOICE` y
  `FILL_IN_BLANK`.
- `TestsService`: FILL_IN_BLANK exige exactamente un `___` y que la
  respuesta sea una de las fichas; TRUE_FALSE exige "true"/"false" y guarda
  `options` como `["true", "false"]`. La calificación reutiliza la de opción
  múltiple (siempre en el backend).

### ecoguide-app

- Panel del maestro: `question-builder.tsx` se dividió por tipo
  (`question-type-selector`, `choice-answer-fields` compartido por opción
  múltiple y completar el espacio, `word-order-fields`, `true-false-fields`,
  `fill-in-blank-preview`). Completar el espacio tiene botón "Insertar
  espacio ___" y vista previa con la ficha correcta en el hueco.
- `test.schema.ts`: mismas reglas que la API para los dos tipos nuevos.
- Estudiante:
  - `draggable-chip.tsx` (nuevo): ficha tocable/arrastrable extraída de
    "ordenar palabras" y compartida con "completar el espacio". El filtro
    del click que sigue a un arrastre es compartido entre fichas (ese click
    puede caer sobre otra ficha).
  - `fill-in-blank-question.tsx` (nuevo): oración con hueco + banco de
    fichas; tocar o arrastrar coloca/cambia/quita la ficha.
  - `true-false-swipe-question.tsx` (nuevo): tarjeta que se inclina y
    muestra el sello TRUE/FALSE al arrastrar; pasado el umbral sale volando
    y regresa marcada. Botones Falso/Verdadero y flechas ← → como
    alternativa. Con `prefers-reduced-motion` no hay vuelo ni inclinación.
  - `test-taker.tsx`: integra ambos tipos; la oración con hueco no se
    traduce (es el inglés que se practica).
  - `test-results.tsx`: completar el espacio muestra la oración con la
    ficha elegida en el hueco (tachada si es incorrecta); V/F muestra
    "Verdadero"/"Falso".
- `lib/utils/question-answer.ts` (nuevo): muestra "true"/"false" como
  "Verdadero"/"Falso"; se usa también en los intentos que ve el docente.

## Razones del cambio

Más variedad de práctica, con interacciones pensadas para el celular.
Completar el espacio reutiliza la mecánica de fichas de ordenar palabras.

## Resultado final

Un examen puede mezclar los cuatro tipos. Se verificó en navegador (vista
móvil): colocar, cambiar y quitar la ficha tocando y arrastrando; deslizar
la tarjeta, un arrastre corto que no responde, botones y teclado; y el
envío de las cuatro respuestas.
