"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { Spinner } from "@heroui/react";
import { ImagePlus, X } from "lucide-react";
import { useLanguageStore } from "@/store/language-store";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface SingleImageUploaderProps {
  image: string | undefined;
  onChange: (image: string | undefined) => void;
  /** Sube el archivo y llama a `onUploaded` con la URL pública (cada feature usa su propio hook/carpeta). */
  onUpload: (file: File, onUploaded: (url: string) => void) => void;
  isUploading: boolean;
  error?: string;
}

/**
 * Selector de UNA imagen opcional (click o arrastrar), con vista previa y
 * botón para quitarla. Compartido entre FlashCards y Tests (preguntas con
 * imagen) — ver CLAUDE.md: "si dos features necesitan compartir algo, ese
 * algo sube a components/". La subida en sí la inyecta cada feature vía
 * `onUpload`, para mantener su propio hook de React Query y carpeta.
 */
export function SingleImageUploader({
  image,
  onChange,
  onUpload,
  isUploading,
  error,
}: SingleImageUploaderProps) {
  const language = useLanguageStore((state) => state.language);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  function processFile(file: File | undefined) {
    if (!file) {
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return;
    }

    onUpload(file, onChange);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    processFile(file);
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDraggingOver(false);

    if (isUploading) {
      return;
    }

    processFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-start gap-3">
        {image ? (
          <div className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border">
            <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(undefined)}
              aria-label={language === "en" ? "Remove image" : "Quitar imagen"}
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-60 ${
              isDraggingOver ? "border-accent bg-accent-soft/40" : "border-border"
            }`}
          >
            {isUploading ? (
              <Spinner size="sm" />
            ) : (
              <>
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-medium">
                  {language === "en" ? "Add" : "Agregar"}
                </span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <p className="text-xs text-muted">
        {language === "en"
          ? "Optional · JPEG, PNG or WEBP, up to 5 MB."
          : "Opcional · JPEG, PNG o WEBP, hasta 5 MB."}
      </p>

      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
