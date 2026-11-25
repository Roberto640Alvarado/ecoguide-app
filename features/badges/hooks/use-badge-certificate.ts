"use client";

import { useState } from "react";
import { toast } from "@heroui/react";
import { useAuthStore } from "@/store/auth-store";
import { useLanguageStore } from "@/store/language-store";
import { canvasToBlob, drawCertificate, CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH } from "../utils/draw-certificate";
import { jpegToPdf } from "../utils/jpeg-to-pdf";
import type { EarnedBadge } from "../types/badge.types";

type CertificateAction = "download" | "share";

/** "Guardián del Volcán" → "guardian-del-volcan" (para el nombre del archivo). */
function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Se libera después para no cortar la descarga en algunos navegadores.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/**
 * Genera el certificado de una insignia ganada (en el navegador) y permite:
 * - Descargarlo en PDF (A4 horizontal).
 * - Compartirlo: en celular abre el menú nativo con la imagen del
 *   certificado; si el navegador no puede compartir archivos, comparte el
 *   texto y el enlace, y si tampoco eso, lo copia al portapapeles.
 *
 * `badgeName` es el nombre ya traducido que se ve en pantalla.
 */
export function useBadgeCertificate(badge: EarnedBadge | null, badgeName: string) {
  const user = useAuthStore((state) => state.user);
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const [pendingAction, setPendingAction] = useState<CertificateAction | null>(null);

  async function buildCanvas() {
    if (!badge) throw new Error("No hay insignia.");

    return drawCertificate({
      studentName: user ? `${user.name} ${user.lastName}`.trim() : "",
      badgeName,
      badgeImageUrl: badge.imageUrl || null,
      areaName: badge.protectedAreaName ?? "",
      // Respaldo por si la API todavía no envía los datos del otorgamiento.
      earnedAt: badge.earnedAt ? new Date(badge.earnedAt) : new Date(),
      certificateId: badge.certificateId ?? badge.id,
      language,
    });
  }

  const fileBaseName = `${en ? "certificate" : "certificado"}-${slugify(badgeName) || "ecoguide"}`;
  const shareText = en
    ? `I earned the "${badgeName}" badge on EcoGuide Training! 🌿`
    : `¡Obtuve la insignia "${badgeName}" en EcoGuide Training! 🌿`;

  async function downloadPdf() {
    setPendingAction("download");
    try {
      const canvas = await buildCanvas();
      const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.92);
      const bytes = new Uint8Array(await jpeg.arrayBuffer());
      const pdf = jpegToPdf(
        bytes,
        CERTIFICATE_WIDTH,
        CERTIFICATE_HEIGHT,
        `${en ? "Certificate" : "Certificado"} - ${badgeName}`,
      );
      triggerDownload(pdf, `${fileBaseName}.pdf`);
    } catch {
      toast.danger(
        en ? "We couldn't create the certificate. Try again." : "No se pudo generar el certificado. Intenta de nuevo.",
      );
    } finally {
      setPendingAction(null);
    }
  }

  async function share() {
    setPendingAction("share");
    try {
      const canvas = await buildCanvas();
      const png = await canvasToBlob(canvas, "image/png");
      const file = new File([png], `${fileBaseName}.png`, { type: "image/png" });
      const url = window.location.origin;

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "EcoGuide Training", text: shareText });
      } else if (typeof navigator.share === "function") {
        await navigator.share({ title: "EcoGuide Training", text: shareText, url });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${url}`);
        toast.success(
          en ? "Message copied. Paste it wherever you want to share it." : "Mensaje copiado. Pégalo donde quieras compartirlo.",
        );
      }
    } catch (error) {
      // Cerrar el menú de compartir no es un error.
      if (!isAbortError(error)) {
        toast.danger(en ? "We couldn't share the certificate." : "No se pudo compartir el certificado.");
      }
    } finally {
      setPendingAction(null);
    }
  }

  return { buildCanvas, downloadPdf, share, pendingAction };
}
