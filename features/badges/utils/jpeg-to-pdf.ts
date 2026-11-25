/**
 * Arma un PDF de una sola página (A4 horizontal) con una imagen JPEG a
 * página completa. Se escribe a mano (formato PDF 1.4 mínimo: catálogo,
 * páginas, página, imagen DCTDecode y su contenido) para no agregar una
 * librería de PDF al proyecto solo para esto.
 */

/** A4 horizontal en puntos PDF (1 pt = 1/72 in). */
const PAGE_WIDTH_PT = 842;
const PAGE_HEIGHT_PT = 595;

const encoder = new TextEncoder();

/**
 * Las cadenas de metadatos de un PDF con acentos deben ir en UTF-16BE con
 * BOM; se escriben como cadena hexadecimal (<FEFF...>).
 */
function toUtf16BeHex(text: string): string {
  let hex = "FEFF";
  for (let i = 0; i < text.length; i++) {
    hex += text.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase();
  }
  return hex;
}

export function jpegToPdf(
  jpegBytes: Uint8Array,
  imageWidthPx: number,
  imageHeightPx: number,
  title: string,
): Blob {
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;

  function push(part: string | Uint8Array) {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  }

  function startObject(id: number) {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
  }

  const content = `q ${PAGE_WIDTH_PT} 0 0 ${PAGE_HEIGHT_PT} 0 0 cm /Im0 Do Q\n`;
  const titleHex = toUtf16BeHex(title);

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  startObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  startObject(2);
  push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  startObject(3);
  push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH_PT} ${PAGE_HEIGHT_PT}] ` +
      "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
  );

  startObject(4);
  push(
    `<< /Type /XObject /Subtype /Image /Width ${imageWidthPx} /Height ${imageHeightPx} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  push(jpegBytes);
  push("\nendstream\nendobj\n");

  startObject(5);
  push(`<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream\nendobj\n`);

  startObject(6);
  push(`<< /Title <${titleHex}> /Producer (EcoGuide Training) >>\nendobj\n`);

  const xrefOffset = length;
  const objectCount = 7;
  push(`xref\n0 ${objectCount}\n0000000000 65535 f \n`);
  for (let id = 1; id < objectCount; id++) {
    push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  push(
    `trailer\n<< /Size ${objectCount} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}
