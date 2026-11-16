"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  FiLock,
  FiMonitor,
  FiShield,
  FiZap,
} from "react-icons/fi";
import { BiImage } from "react-icons/bi";

import { ErrorAlert } from "@/components/ErrorAlert";
import { ImageCompressionResultCard } from "@/components/ImageCompressionResultCard";
import { ImageFormatSelector } from "@/components/ImageFormatSelector";
import { ImagePreviewCard } from "@/components/ImagePreviewCard";
import { ImageQualitySlider } from "@/components/ImageQualitySlider";
import { ImageUploadZone } from "@/components/ImageUploadZone";
import { Button } from "@/components/ui/components";
import { useImageDimensions } from "@/hooks/use-image-dimensions";
import {
  DEFAULT_IMAGE_OUTPUT_FORMAT,
  DEFAULT_IMAGE_QUALITY,
  IMAGE_ERROR_MESSAGES,
} from "@/lib/image-constants";
import {
  compressImageService,
  downloadImageBlob,
} from "@/services/images/compress-image/compress-image.service";
import type {
  ImageAppState,
  ImageCompressionResult,
  ImageFileInfo,
  ImageOutputFormat,
} from "@/types/image";

const FEATURES = [
  {
    icon: FiZap,
    title: "Compressão rápida",
    description: "Processamento em poucos segundos",
  },
  {
    icon: FiShield,
    title: "Alta qualidade",
    description: "Mantém a qualidade do seu conteúdo",
  },
  {
    icon: FiLock,
    title: "Seguro",
    description: "Seus arquivos são processados com total segurança",
  },
  {
    icon: FiMonitor,
    title: "Formatos modernos",
    description: "Converta para JPEG, PNG, WebP ou AVIF",
  },
] as const;

export function ImageCompressor() {
  const [appState, setAppState] = useState<ImageAppState>("idle");
  const [selected, setSelected] = useState<ImageFileInfo | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>(
    DEFAULT_IMAGE_OUTPUT_FORMAT,
  );
  const [quality, setQuality] = useState(DEFAULT_IMAGE_QUALITY);
  const [result, setResult] = useState<ImageCompressionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const resultPreviewUrlRef = useRef<string | null>(null);
  const dimensions = useImageDimensions(selected?.previewUrl ?? null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (selected?.previewUrl) URL.revokeObjectURL(selected.previewUrl);
      if (resultPreviewUrlRef.current) {
        URL.revokeObjectURL(resultPreviewUrlRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearSelectedPreview = useCallback(() => {
    if (selected?.previewUrl) {
      URL.revokeObjectURL(selected.previewUrl);
    }
  }, [selected]);

  const clearResultPreview = useCallback(() => {
    if (resultPreviewUrlRef.current) {
      URL.revokeObjectURL(resultPreviewUrlRef.current);
      resultPreviewUrlRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearSelectedPreview();
    clearResultPreview();
    setSelected(null);
    setResult(null);
    setErrorMessage(null);
    setFormat(DEFAULT_IMAGE_OUTPUT_FORMAT);
    setQuality(DEFAULT_IMAGE_QUALITY);
    setAppState("idle");
    setDownloading(false);
  }, [clearResultPreview, clearSelectedPreview]);

  const handleFileAccepted = useCallback(
    (file: File) => {
      clearSelectedPreview();
      clearResultPreview();
      setResult(null);
      setErrorMessage(null);

      const previewUrl = URL.createObjectURL(file);
      setSelected({
        file,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        width: null,
        height: null,
        previewUrl,
      });
      setAppState("selected");
    },
    [clearResultPreview, clearSelectedPreview],
  );

  const handleValidationError = useCallback(
    (message: string, code: "invalid" | "too_large") => {
      setErrorMessage(message);
      setAppState(code === "too_large" ? "too_large" : "invalid");
    },
    [],
  );

  const handleCompress = useCallback(async () => {
    if (!selected || appState === "processing") return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    clearResultPreview();
    setResult(null);
    setAppState("processing");

    try {
      const compressionResult = await compressImageService({
        file: selected.file,
        format,
        quality,
        signal: controller.signal,
      });

      const previewUrl = URL.createObjectURL(compressionResult.blob);
      resultPreviewUrlRef.current = previewUrl;

      setResult({
        blob: compressionResult.blob,
        previewUrl,
        fileName: compressionResult.fileName,
        format: compressionResult.format,
        quality: compressionResult.quality,
        originalSize: compressionResult.originalSize,
        compressedSize: compressionResult.compressedSize,
        savedBytes: compressionResult.savedBytes,
        reductionPercent: compressionResult.reductionPercent,
        originalPreviewUrl: selected.previewUrl,
      });
      setAppState("completed");
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof Error
          ? error.message
          : IMAGE_ERROR_MESSAGES.generic;
      setErrorMessage(message);
      setAppState("error");
    }
  }, [appState, clearResultPreview, format, quality, selected]);

  const handleDownload = useCallback(() => {
    if (!result) return;

    setDownloading(true);
    setErrorMessage(null);

    try {
      downloadImageBlob(result.blob, result.fileName);
    } catch {
      setErrorMessage(IMAGE_ERROR_MESSAGES.downloadFailed);
    } finally {
      setDownloading(false);
    }
  }, [result]);

  const isBusy = appState === "processing";
  const selectedWithDimensions = selected
    ? {
        ...selected,
        width: dimensions?.width ?? selected.width,
        height: dimensions?.height ?? selected.height,
      }
    : null;
  const showUpload =
    appState === "idle" ||
    appState === "invalid" ||
    appState === "too_large";

  return (
    <section className="flex-1 px-[30px] py-8">
      <div className="flex w-full flex-col gap-8">
        <div className="flex flex-col gap-2 sm:gap-3">
          <p className="text-xs font-medium tracking-[0.12em] text-gray-text uppercase">
            Compressão de arquivos
          </p>
          <h1 className="text-[clamp(1.75rem,5vw,3rem)] leading-tight font-dm-serif-display">
            Comprima suas imagens
          </h1>
          <p className="max-w-2xl text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed text-gray-text">
            Reduza o tamanho e converta para JPEG, PNG, WebP ou AVIF mantendo um
            bom equilíbrio entre qualidade e desempenho.
          </p>
        </div>

        {errorMessage ? (
          <ErrorAlert
            message={errorMessage}
            onDismiss={() => {
              setErrorMessage(null);
              if (appState === "invalid" || appState === "too_large") {
                setAppState(selected ? "selected" : "idle");
              }
            }}
          />
        ) : null}

        {showUpload ? (
          <div className="flex flex-col gap-6 rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-sm font-medium text-gray-text">
              <BiImage className="h-3.5 w-3.5" aria-hidden />
              Imagens
            </span>

            <ImageUploadZone
              onFileAccepted={handleFileAccepted}
              onValidationError={handleValidationError}
            />

            <ul className="grid grid-cols-1 gap-6 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {FEATURES.map(({ icon: Icon, title, description }, index) => (
                <li
                  key={title}
                  className={`flex flex-col gap-3 lg:px-5 ${
                    index > 0 ? "lg:border-l lg:border-border" : ""
                  } ${index === 0 ? "lg:pl-0" : ""} ${
                    index === FEATURES.length - 1 ? "lg:pr-0" : ""
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-primary">
                    <Icon className="h-4 w-4" aria-hidden />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold text-foreground">
                      {title}
                    </p>
                    <p className="text-sm leading-relaxed text-gray-text">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {(appState === "selected" || appState === "error") &&
        selectedWithDimensions ? (
          <div className="flex flex-col gap-5 rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <ImagePreviewCard
              name={selectedWithDimensions.name}
              size={selectedWithDimensions.size}
              mimeType={selectedWithDimensions.mimeType}
              width={selectedWithDimensions.width}
              height={selectedWithDimensions.height}
              previewUrl={selectedWithDimensions.previewUrl}
              label="Pré-visualização da imagem original"
            />

            <ImageFormatSelector
              value={format}
              onChange={setFormat}
              disabled={isBusy}
            />

            <ImageQualitySlider
              value={quality}
              format={format}
              onChange={setQuality}
              disabled={isBusy}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                size="lg"
                className="w-full sm:flex-1"
                onClick={handleCompress}
                disabled={isBusy}
              >
                Iniciar compressão
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full sm:flex-1"
                onClick={resetAll}
                disabled={isBusy}
              >
                Escolher outro arquivo
              </Button>
            </div>
          </div>
        ) : null}

        {isBusy ? (
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
              <div
                className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent"
                aria-hidden
              />
              <div className="flex flex-col gap-1">
                <p className="font-dm-serif-display text-xl text-foreground">
                  Processando imagem…
                </p>
                <p className="text-sm text-gray-text">
                  Isso pode levar alguns segundos, dependendo do tamanho do
                  arquivo.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {appState === "completed" && result ? (
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <ImageCompressionResultCard
              result={result}
              onDownload={handleDownload}
              onReset={resetAll}
              downloading={downloading}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
