"use client";

import { Download, Loader2, Share2 } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";
import { useBadgeCertificate } from "../hooks/use-badge-certificate";
import type { EarnedBadge } from "../types/badge.types";

interface BadgeCertificateActionsProps {
  badge: EarnedBadge;
  /** Nombre de la insignia tal como se muestra (ya traducido). */
  badgeName: string;
}

/** Botones "Descargar certificado (PDF)" y "Compartir" de una insignia ganada. */
export function BadgeCertificateActions({ badge, badgeName }: BadgeCertificateActionsProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const { downloadPdf, share, pendingAction } = useBadgeCertificate(badge, badgeName);
  const isBusy = pendingAction !== null;

  return (
    <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
      <button
        type="button"
        onClick={downloadPdf}
        disabled={isBusy}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-60"
      >
        {pendingAction === "download" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        {en ? "Download certificate" : "Descargar certificado"}
      </button>
      <button
        type="button"
        onClick={share}
        disabled={isBusy}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-accent/40 bg-surface px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent-soft/50 disabled:pointer-events-none disabled:opacity-60"
      >
        {pendingAction === "share" ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4" aria-hidden="true" />
        )}
        {en ? "Share" : "Compartir"}
      </button>
    </div>
  );
}
