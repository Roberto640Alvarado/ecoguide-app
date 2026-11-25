"use client";

import { useEffect, useState } from "react";
import {
  ModalRoot,
  ModalBackdrop,
  ModalContainer,
  ModalDialog,
  ModalHeader,
  ModalHeading,
  ModalBody,
  ModalCloseTrigger,
  useOverlayState,
} from "@heroui/react";
import { X } from "lucide-react";
import { EcoLoader } from "@/components/ui/eco-loader";
import { useLanguageStore } from "@/store/language-store";
import { useTranslatedText } from "@/features/translation/hooks/use-translated-texts";
import { useBadgeCertificate } from "../hooks/use-badge-certificate";
import type { EarnedBadge } from "../types/badge.types";
import { BadgeCertificateActions } from "./badge-certificate-actions";

interface BadgeCertificateDialogProps {
  /** Insignia ganada cuyo certificado se muestra. `null` mantiene el modal cerrado. */
  badge: EarnedBadge | null;
  onClose: () => void;
}

/**
 * Vista previa del certificado de una insignia ya ganada, con los botones
 * para descargarlo en PDF o compartirlo. Se abre desde las insignias del
 * dashboard y del final del recorrido.
 */
export function BadgeCertificateDialog({ badge, onClose }: BadgeCertificateDialogProps) {
  const language = useLanguageStore((state) => state.language);
  const en = language === "en";
  const badgeName = useTranslatedText(badge?.name ?? "");
  const { buildCanvas } = useBadgeCertificate(badge, badgeName);
  const [preview, setPreview] = useState<{ key: string; url: string } | null>(null);
  const previewKey = badge ? `${badge.id}-${language}-${badgeName}` : "";
  const state = useOverlayState({
    isOpen: badge !== null,
    onOpenChange: (open) => {
      if (!open) onClose();
    },
  });

  useEffect(() => {
    if (!badge) return;
    let cancelled = false;

    buildCanvas()
      .then((canvas) => {
        if (!cancelled) {
          setPreview({ key: previewKey, url: canvas.toDataURL("image/jpeg", 0.85) });
        }
      })
      .catch(() => {
        if (!cancelled) setPreview(null);
      });

    return () => {
      cancelled = true;
    };
    // Se regenera solo cuando cambia la insignia, el idioma o el nombre
    // traducido (buildCanvas se recrea en cada render).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey]);

  const currentPreview = preview?.key === previewKey ? preview.url : null;

  return (
    <ModalRoot state={state}>
      <ModalBackdrop variant="blur">
        <ModalContainer size="lg">
          <ModalDialog>
            <ModalHeader>
              <ModalHeading>{en ? "Your certificate" : "Tu certificado"}</ModalHeading>
              <ModalCloseTrigger>
                <X className="h-4 w-4" aria-hidden="true" />
              </ModalCloseTrigger>
            </ModalHeader>
            <ModalBody>
              {badge && (
                <div className="flex flex-col gap-4">
                  <div className="overflow-hidden rounded-xl border border-border bg-surface-secondary shadow-sm">
                    {currentPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element -- data URL generada en el navegador
                      <img
                        src={currentPreview}
                        alt={
                          en
                            ? `Certificate for the ${badgeName} badge`
                            : `Certificado de la insignia ${badgeName}`
                        }
                        className="aspect-[2339/1654] w-full object-contain"
                      />
                    ) : (
                      <div className="flex aspect-[2339/1654] w-full items-center justify-center">
                        <EcoLoader
                          size="sm"
                          className="py-0"
                          message={en ? "Preparing your certificate" : "Preparando tu certificado"}
                        />
                      </div>
                    )}
                  </div>
                  <BadgeCertificateActions badge={badge} badgeName={badgeName} />
                </div>
              )}
            </ModalBody>
          </ModalDialog>
        </ModalContainer>
      </ModalBackdrop>
    </ModalRoot>
  );
}
