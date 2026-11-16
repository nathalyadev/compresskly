"use client";

import { FiDownload } from "react-icons/fi";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
} from "@/components/ui/components";
import { getImageOutputFormatMeta } from "@/lib/image-validation";
import { formatBytes, formatPercent } from "@/lib/utils";
import type { ImageCompressionResult } from "@/types/image";

interface ImageCompressionResultCardProps {
  result: ImageCompressionResult;
  onDownload: () => void;
  onReset: () => void;
  downloading?: boolean;
}

export function ImageCompressionResultCard({
  result,
  onDownload,
  onReset,
  downloading = false,
}: ImageCompressionResultCardProps) {
  const formatMeta = getImageOutputFormatMeta(result.format);

  return (
    <Card className="overflow-hidden py-0">
      <CardHeader className="border-b pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-lg">Imagem processada</CardTitle>
          <Badge variant="secondary">{formatMeta.label}</Badge>
          <Badge variant="outline">Qualidade {result.quality}</Badge>
        </div>
        <CardDescription>
          Compare o original com o resultado e baixe o arquivo processado.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-2 gap-4 py-5 sm:grid-cols-4">
        <Stat label="Original" value={formatBytes(result.originalSize)} />
        <Stat label="Final" value={formatBytes(result.compressedSize)} />
        <Stat label="Economia" value={formatBytes(result.savedBytes)} />
        <Stat
          label="Redução"
          value={formatPercent(result.reductionPercent)}
        />
      </CardContent>

      <Separator />

      <div className="grid gap-0 md:grid-cols-2">
        <PreviewPane
          title="Original"
          src={result.originalPreviewUrl}
          alt="Pré-visualização da imagem original"
        />
        <PreviewPane
          title="Processada"
          src={result.previewUrl}
          alt="Pré-visualização da imagem processada"
          className="border-t border-border md:border-t-0 md:border-l"
        />
      </div>

      <CardFooter className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="lg"
          className="w-full sm:flex-1"
          onClick={onDownload}
          disabled={downloading}
          aria-label="Baixar imagem processada"
        >
          <FiDownload aria-hidden />
          {downloading ? "Baixando..." : "Baixar imagem"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full sm:flex-1"
          onClick={onReset}
        >
          Comprimir outra imagem
        </Button>
      </CardFooter>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}

function PreviewPane({
  title,
  src,
  alt,
  className,
}: {
  title: string;
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="border-b border-border px-4 py-2 text-sm font-medium text-foreground">
        {title}
      </p>
      <div className="flex min-h-[220px] items-center justify-center bg-muted/40 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="max-h-[280px] w-auto max-w-full object-contain"
        />
      </div>
    </div>
  );
}
