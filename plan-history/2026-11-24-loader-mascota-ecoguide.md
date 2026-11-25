# Loader con el logo de EcoGuide

## Objetivo

Reemplazar los spinners genéricos de las cargas de página/sección por una
animación con la identidad de EcoGuide.

## Cambios realizados

- `components/ui/eco-loader.tsx` (nuevo): `EcoLoader` muestra el logo de
  EcoGuide con un arco verde de marca girando alrededor y un pulso suave,
  más un mensaje con puntos animados.
  - Tamaños `sm`, `md` (por defecto) y `lg`.
  - `fullScreen`: pantalla completa con el nombre "EcoGuide" debajo del
    logo; se usa mientras se rehidrata la sesión (`DashboardShell`).
  - Un solo logo a la vez: un registro global de loaders montados hace que
    solo el primero dibuje el logo (los demás conservan su espacio vacío y
    toman el turno al desmontarse el primero). Ej.: mapa + lista de áreas.
  - `fullScreen` aparece con 500 ms de retraso: en un refresh normal la
    sesión se rehidrata antes y solo se ve el loader de la página.
  - `role="status"` + `aria-live`; con `prefers-reduced-motion` el logo
    queda quieto (sin giro ni pulso).
- Cargas de página/sección del docente (áreas, edición de área, flashcard,
  insignia, examen, chatbot, speaking, progreso de estudiantes) usan
  `<EcoLoader />`.
- Vistas del estudiante con mensajes de contexto bilingües: "Explorando las
  áreas protegidas", "Preparando el área", "Preparando tu recorrido",
  "Barajando tus flashcards", "Preparando tu examen", "Tu guía va en
  camino", "Calentando el micrófono", "Cargando tu progreso". El mapa de
  áreas usa el tamaño `sm` mientras carga.

## Razones del cambio

Dar personalidad a las esperas y reforzar la marca. Primero se probó con la
mascota cambiando de pose, pero se decidió dejar solo el logo. Las cargas
pequeñas (botones, filas de tabla, uploaders, envío de formularios) siguen
con Spinner/Loader2: a ese tamaño el logo no se distingue.

## Resultado final

Toda carga de página o sección muestra el logo de EcoGuide animado, y al
entrar a la app se ve en pantalla completa con el nombre de marca.
