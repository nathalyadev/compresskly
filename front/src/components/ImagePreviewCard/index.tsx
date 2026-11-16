"use client";

import { getSourceFormatLabel } from "@/lib/image-validation";
import { formatBytes } from "@/lib/utils";

interface ImagePreviewCardProps {
  name: string;
  size: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  previewUrl: string;
  label?: string;
}

export function ImagePreviewCard({
  name,
  size,
  mimeType,
  width,
  height,
  previewUrl,
  label = "Pré-visualização",
}: ImagePreviewCardProps) {
  const formatLabel = getSourceFormatLabel(name, mimeType);
  const dimensionsLabel =
    width && height ? `${width} × ${height}px` : "Carregando…";

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="border-b border-border px-4 py-3 sm:px-5">
        <p className="truncate text-sm font-medium text-foreground" title={name}>
          {name}
        </p>
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-text">
          <div className="flex gap-1">
            <dt>Formato:</dt>
            <dd className="font-medium text-foreground">{formatLabel}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Dimensões:</dt>
            <dd className="font-medium text-foreground">{dimensionsLabel}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Tamanho:</dt>
            <dd className="font-medium text-foreground">{formatBytes(size)}</dd>
          </div>
        </dl>
      </div>
      <div className="relative flex min-h-[200px] items-center justify-center bg-muted/40 p-4">
        {/* object URLs from local files; next/image remote config is not needed */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={label}
          className="max-h-[360px] w-auto max-w-full object-contain"
        />
      </div>
    </div>
  );
}
