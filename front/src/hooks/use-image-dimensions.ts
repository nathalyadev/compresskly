"use client";

import { useEffect, useState } from "react";

export function useImageDimensions(
  previewUrl: string | null,
): { width: number; height: number } | null {
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (!previewUrl) {
      setDimensions(null);
      return;
    }

    let cancelled = false;
    const image = new window.Image();

    const onLoad = () => {
      if (cancelled) return;
      setDimensions({
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };

    const onError = () => {
      if (cancelled) return;
      setDimensions(null);
    };

    image.addEventListener("load", onLoad);
    image.addEventListener("error", onError);
    image.src = previewUrl;

    return () => {
      cancelled = true;
      image.removeEventListener("load", onLoad);
      image.removeEventListener("error", onError);
    };
  }, [previewUrl]);

  return dimensions;
}
