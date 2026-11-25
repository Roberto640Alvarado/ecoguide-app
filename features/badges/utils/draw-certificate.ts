/**
 * Dibuja el certificado de una insignia en un <canvas> (A4 horizontal,
 * ~200 dpi) con la paleta de marca de EcoGuide. El resultado se exporta a
 * PDF (jpeg-to-pdf) o a PNG para compartir.
 */

export const CERTIFICATE_WIDTH = 2339;
export const CERTIFICATE_HEIGHT = 1654;

const INK_BLACK = "#011627";
const SEA_GREEN = "#09814A";
const STEEL_BLUE = "#6D9DC5";
const PORCELAIN = "#FDFFFC";
const ROSY_GRANITE = "#84828F";

export interface CertificateData {
  studentName: string;
  badgeName: string;
  badgeImageUrl: string | null;
  areaName: string;
  earnedAt: Date;
  certificateId: string;
  language: "es" | "en";
}

const COPY = {
  es: {
    title: "CERTIFICADO DE LOGRO",
    awardedTo: "Se otorga a",
    reason: "por completar el recorrido del área protegida",
    badge: "Insignia obtenida",
    date: "Fecha",
    folio: "Folio",
    locale: "es-SV",
  },
  en: {
    title: "CERTIFICATE OF ACHIEVEMENT",
    awardedTo: "Awarded to",
    reason: "for completing the tour of the protected area",
    badge: "Badge earned",
    date: "Date",
    folio: "ID",
    locale: "en-US",
  },
} as const;

/**
 * Las imágenes se piden a través del optimizador de Next.js (mismo origen),
 * así el canvas no queda "contaminado" por CORS y se puede exportar.
 */
function sameOriginImageUrl(url: string, width: number): string {
  if (url.startsWith("/")) return url;
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=90`;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    // Si la imagen no carga, el certificado se dibuja sin ella.
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/** Fuente de la app (Open Sans vía next/font, cuyo nombre real lleva hash). */
function appFontFamily(): string {
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

/** Reduce el tamaño de letra hasta que el texto quepa en `maxWidth`. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  startSize: number,
  minSize: number,
  maxWidth: number,
  family: string,
): void {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${family}`;
  }
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  spacing: number,
): void {
  const characters = [...text];
  const total =
    characters.reduce((sum, char) => sum + ctx.measureText(char).width, 0) +
    spacing * (characters.length - 1);
  let x = centerX - total / 2;

  ctx.textAlign = "left";
  for (const char of characters) {
    ctx.fillText(char, x, y);
    x += ctx.measureText(char).width + spacing;
  }
  ctx.textAlign = "center";
}

/** Hoja decorativa simple (dos curvas) para las esquinas. */
function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.45, size, 0);
  ctx.quadraticCurveTo(size * 0.55, size * 0.45, 0, 0);
  ctx.fill();
  ctx.restore();
}

function drawCornerLeaves(ctx: CanvasRenderingContext2D): void {
  const corners: [number, number, number][] = [
    [150, 150, Math.PI / 4],
    [CERTIFICATE_WIDTH - 150, 150, (3 * Math.PI) / 4],
    [150, CERTIFICATE_HEIGHT - 150, -Math.PI / 4],
    [CERTIFICATE_WIDTH - 150, CERTIFICATE_HEIGHT - 150, (-3 * Math.PI) / 4],
  ];

  for (const [x, y, angle] of corners) {
    drawLeaf(ctx, x, y, 120, angle - 0.35, SEA_GREEN);
    drawLeaf(ctx, x, y, 95, angle + 0.35, STEEL_BLUE);
  }
}

export async function drawCertificate(data: CertificateData): Promise<HTMLCanvasElement> {
  const t = COPY[data.language];
  const canvas = document.createElement("canvas");
  canvas.width = CERTIFICATE_WIDTH;
  canvas.height = CERTIFICATE_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo crear el certificado.");

  await document.fonts.ready;
  const family = appFontFamily();
  const [logo, badgeImage] = await Promise.all([
    loadImage("/logo.png"),
    data.badgeImageUrl ? loadImage(sameOriginImageUrl(data.badgeImageUrl, 640)) : null,
  ]);

  const centerX = CERTIFICATE_WIDTH / 2;
  const contentWidth = CERTIFICATE_WIDTH - 520;

  // Fondo y marcos.
  ctx.fillStyle = PORCELAIN;
  ctx.fillRect(0, 0, CERTIFICATE_WIDTH, CERTIFICATE_HEIGHT);
  ctx.strokeStyle = SEA_GREEN;
  ctx.lineWidth = 28;
  ctx.strokeRect(60, 60, CERTIFICATE_WIDTH - 120, CERTIFICATE_HEIGHT - 120);
  ctx.strokeStyle = STEEL_BLUE;
  ctx.lineWidth = 4;
  ctx.strokeRect(110, 110, CERTIFICATE_WIDTH - 220, CERTIFICATE_HEIGHT - 220);
  drawCornerLeaves(ctx);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Logo.
  if (logo) {
    const logoHeight = 190;
    const logoWidth = (logo.width / logo.height) * logoHeight;
    ctx.drawImage(logo, centerX - logoWidth / 2, 170, logoWidth, logoHeight);
  }

  // Título.
  ctx.fillStyle = SEA_GREEN;
  ctx.font = `700 58px ${family}`;
  drawSpacedText(ctx, t.title, centerX, 450, 14);

  // Estudiante.
  ctx.fillStyle = ROSY_GRANITE;
  ctx.font = `400 42px ${family}`;
  ctx.fillText(t.awardedTo, centerX, 560);

  ctx.fillStyle = INK_BLACK;
  fitFont(ctx, data.studentName, 700, 124, 64, contentWidth, family);
  ctx.fillText(data.studentName, centerX, 700);

  ctx.strokeStyle = SEA_GREEN;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX - 520, 740);
  ctx.lineTo(centerX + 520, 740);
  ctx.stroke();

  // Motivo y área.
  ctx.fillStyle = ROSY_GRANITE;
  ctx.font = `400 42px ${family}`;
  ctx.fillText(t.reason, centerX, 820);

  ctx.fillStyle = SEA_GREEN;
  fitFont(ctx, data.areaName, 700, 64, 36, contentWidth, family);
  ctx.fillText(data.areaName, centerX, 900);

  // Insignia.
  const badgeCenterY = 1105;
  const badgeRadius = 135;
  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, badgeCenterY, badgeRadius + 14, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(1, 22, 39, 0.18)";
  ctx.shadowBlur = 30;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#F4C542";
  ctx.beginPath();
  ctx.arc(centerX, badgeCenterY, badgeRadius + 14, 0, Math.PI * 2);
  ctx.stroke();

  if (badgeImage) {
    const scale = Math.min(
      (badgeRadius * 2) / badgeImage.width,
      (badgeRadius * 2) / badgeImage.height,
    );
    const width = badgeImage.width * scale;
    const height = badgeImage.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, badgeCenterY, badgeRadius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(badgeImage, centerX - width / 2, badgeCenterY - height / 2, width, height);
    ctx.restore();
  } else {
    ctx.fillStyle = SEA_GREEN;
    ctx.font = `700 150px ${family}`;
    ctx.textBaseline = "middle";
    ctx.fillText("★", centerX, badgeCenterY);
    ctx.textBaseline = "alphabetic";
  }

  ctx.fillStyle = ROSY_GRANITE;
  ctx.font = `600 30px ${family}`;
  drawSpacedText(ctx, t.badge.toUpperCase(), centerX, 1325, 6);
  ctx.fillStyle = INK_BLACK;
  fitFont(ctx, data.badgeName, 700, 56, 32, contentWidth, family);
  ctx.fillText(data.badgeName, centerX, 1390);

  // Pie: fecha, marca y folio.
  const formattedDate = new Intl.DateTimeFormat(t.locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(data.earnedAt);
  const footerY = 1490;

  ctx.textAlign = "left";
  ctx.fillStyle = ROSY_GRANITE;
  ctx.font = `600 28px ${family}`;
  ctx.fillText(t.date.toUpperCase(), 340, footerY - 44);
  ctx.fillStyle = INK_BLACK;
  ctx.font = `600 36px ${family}`;
  ctx.fillText(formattedDate, 340, footerY);

  ctx.textAlign = "right";
  ctx.fillStyle = ROSY_GRANITE;
  ctx.font = `600 28px ${family}`;
  ctx.fillText(t.folio.toUpperCase(), CERTIFICATE_WIDTH - 340, footerY - 44);
  ctx.fillStyle = INK_BLACK;
  ctx.font = `600 32px ${family}`;
  ctx.fillText(data.certificateId.toUpperCase(), CERTIFICATE_WIDTH - 340, footerY);

  ctx.textAlign = "center";
  ctx.font = `700 44px ${family}`;
  const eco = "Eco";
  const rest = "Guide Training";
  const ecoWidth = ctx.measureText(eco).width;
  const totalWidth = ecoWidth + ctx.measureText(rest).width;
  ctx.textAlign = "left";
  ctx.fillStyle = SEA_GREEN;
  ctx.fillText(eco, centerX - totalWidth / 2, footerY);
  ctx.fillStyle = INK_BLACK;
  ctx.fillText(rest, centerX - totalWidth / 2 + ecoWidth, footerY);

  return canvas;
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: "image/jpeg" | "image/png",
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo exportar el certificado."))),
      type,
      quality,
    );
  });
}
