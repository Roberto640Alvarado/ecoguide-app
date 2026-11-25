"use client";

import { SingleImageUploader } from "@/components/ui/single-image-uploader";
import { useUploadFlashCardImage } from "../hooks/use-upload-flash-card-image";

interface FlashCardImageUploaderProps {
  image: string | undefined;
  onChange: (image: string | undefined) => void;
  error?: string;
}

/**
 * Una flashcard tiene a lo sumo una imagen opcional (`image?: string` en
 * CreateFlashCardDto). La UI vive en SingleImageUploader (compartido con
 * Tests); aquí solo se conecta la subida a la carpeta de flashcards.
 */
export function FlashCardImageUploader({
  image,
  onChange,
  error,
}: FlashCardImageUploaderProps) {
  const uploadImage = useUploadFlashCardImage();

  return (
    <SingleImageUploader
      image={image}
      onChange={onChange}
      error={error}
      isUploading={uploadImage.isPending}
      onUpload={(file, onUploaded) =>
        uploadImage.mutate(file, { onSuccess: ({ url }) => onUploaded(url) })
      }
    />
  );
}
