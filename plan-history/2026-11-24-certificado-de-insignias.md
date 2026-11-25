# Certificado de insignias (descargar en PDF y compartir)

## Objetivo

Al terminar un recorrido, además de mostrar la insignia, dar la opción de
descargar un certificado en PDF o compartirlo. Lo mismo para las insignias
que el estudiante ya tiene.

## Cambios realizados

### ecoguide-api

- `EarnedBadgeResponseDoc` (nuevo): insignia + datos del otorgamiento:
  `certificateId` (id de StudentBadge, usado como folio), `earnedAt` y
  `protectedAreaName`.
- `BadgesRepository`: las insignias ganadas se leen de StudentBadge con su
  insignia y el nombre del área (`include`).
- `GET /student-progress/badges`, `GET /student-progress/by-area/:id/badges`
  y `POST .../check-badges` (`justUnlocked` y `earnedBadges`) devuelven ese
  formato. Son campos agregados: las respuestas anteriores siguen igual.

### ecoguide-app

- `features/badges/utils/draw-certificate.ts`: dibuja el certificado en un
  canvas A4 horizontal (logo, "Certificado de logro", nombre del
  estudiante, área, imagen y nombre de la insignia, fecha y folio) con la
  paleta de marca, en español o inglés según el idioma de la app. La imagen
  de la insignia se pide vía `/_next/image` (mismo origen) para poder
  exportar el canvas.
- `features/badges/utils/jpeg-to-pdf.ts`: arma un PDF de una página con la
  imagen del certificado, sin agregar librerías al proyecto.
- `use-badge-certificate.ts`: descargar PDF y compartir. En celular abre el
  menú nativo con la imagen del certificado; si el navegador no comparte
  archivos, comparte texto y enlace, y si tampoco, lo copia al
  portapapeles.
- `BadgeCertificateActions` y `BadgeCertificateDialog` (vista previa +
  botones).
- `BadgeUnlockDialog` ("¡Insignia desbloqueada!"): agrega los botones.
- Fin del recorrido: las insignias se pueden tocar para ver su certificado
  y hay un botón "Descargar certificado" junto a "Compartir logro".
- Dashboard ("Mis insignias"): tocar una insignia abre su certificado.

## Razones del cambio

Que el estudiante tenga una constancia de su logro que pueda guardar,
imprimir o compartir.

## Resultado final

Se verificó en navegador (es/en, desktop y móvil): vista previa, descarga
del PDF (validado con qpdf: A4 horizontal, una página, título con
acentos) y la opción de compartir copiando el mensaje.
