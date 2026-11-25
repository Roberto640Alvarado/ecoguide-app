"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import { uploadTestQuestionImage } from "../api/tests.api";
import type { ApiError } from "@/lib/api/client";

export function useUploadTestQuestionImage() {
  return useMutation<{ url: string }, ApiError, File>({
    mutationFn: uploadTestQuestionImage,
    onError: (error) => {
      toast.danger(error.message);
    },
  });
}
