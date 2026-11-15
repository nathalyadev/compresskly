"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  FiLock,
  FiMonitor,
  FiShield,
  FiZap,
} from "react-icons/fi";
import { GoVideo } from "react-icons/go";

import { CompressionProgressPanel } from "@/components/CompressionProgressPanel";
import { CompressionResultCard } from "@/components/CompressionResultCard";
import { ErrorAlert } from "@/components/ErrorAlert";
import { QualitySelector } from "@/components/QualitySelector";
import { Button } from "@/components/ui/components";
import { VideoPreviewCard } from "@/components/VideoPreviewCard";
import { VideoUploadZone } from "@/components/VideoUploadZone";
import { useVideoDuration } from "@/hooks/use-video-duration";
import { ERROR_MESSAGES, STATUS_MESSAGES } from "@/lib/constants";
import { downloadCompressedVideoService } from "@/services/video/download-compressed-video/download-compressed-video.service";
import { runVideoCompressionService } from "@/services/video/run-video-compression/run-video-compression.service";
import type {
  AppState,
  CompressionProgress,
  CompressionQuality,
  CompressionResult,
  VideoFileInfo,
} from "@/types/video";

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
    title: "Funciona em qualquer lugar",
    description: "Acesse de onde estiver, no seu navegador",
  },
] as const;

export function VideoCompressor() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [selected, setSelected] = useState<VideoFileInfo | null>(null);
  const [quality, setQuality] = useState<CompressionQuality>("balanced");
  const [progress, setProgress] = useState<CompressionProgress>({
    progress: 0,
    status: "preparing",
    message: STATUS_MESSAGES.preparing,
  });
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const duration = useVideoDuration(selected?.previewUrl ?? null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (selected?.previewUrl) URL.revokeObjectURL(selected.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearSelectedPreview = useCallback(() => {
    if (selected?.previewUrl) {
      URL.revokeObjectURL(selected.previewUrl);
    }
  }, [selected]);

  const clearResultPreview = useCallback(() => {
    setResultPreviewUrl(null);
  }, []);

  const resetAll = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearSelectedPreview();
    clearResultPreview();
    setSelected(null);
    setResult(null);
    setErrorMessage(null);
    setQuality("balanced");
    setProgress({
      progress: 0,
      status: "preparing",
      message: STATUS_MESSAGES.preparing,
    });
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
        duration: null,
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
    if (!selected) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    setResult(null);
    clearResultPreview();
    setAppState("preparing");
    setProgress({
      progress: 2,
      status: "preparing",
      message: STATUS_MESSAGES.preparing,
    });

    try {
      const compressionResult = await runVideoCompressionService({
        file: selected.file,
        quality,
        signal: controller.signal,
        onEvent: (event) => {
          if (event.type === "status" || event.type === "progress") {
            setAppState("processing");
            setProgress({
              progress: event.progress ?? 0,
              status: event.status || "processing",
              message:
                event.message ||
                STATUS_MESSAGES[event.status || "processing"] ||
                STATUS_MESSAGES.processing,
            });
          }
        },
      });

      setResultPreviewUrl(
        compressionResult.previewUrl ?? compressionResult.downloadUrl,
      );
      setResult(compressionResult);
      setAppState("completed");
      setProgress({
        progress: 100,
        status: "completed",
        message: STATUS_MESSAGES.completed,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : ERROR_MESSAGES.generic;
      setErrorMessage(message);
      setAppState("error");
    }
  }, [clearResultPreview, quality, selected]);

  const handleDownload = useCallback(async () => {
    if (!result) return;

    setDownloading(true);
    setErrorMessage(null);

    try {
      await downloadCompressedVideoService({
        videoId: result.videoId,
        fileName: result.fileName,
      });
    } catch {
      setErrorMessage(ERROR_MESSAGES.downloadFailed);
    } finally {
      setDownloading(false);
    }
  }, [result]);

  const isBusy = appState === "preparing" || appState === "processing";
  const selectedWithDuration = selected
    ? { ...selected, duration: duration ?? selected.duration }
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
            Comprima seus vídeos
          </h1>
          <p className="max-w-2xl text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed text-gray-text">
            Reduza o tamanho dos seus arquivos mantendo a melhor qualidade
            visual. Ideal para compartilhar, enviar e armazenar com mais
            facilidade.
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
              <GoVideo className="h-3.5 w-3.5" aria-hidden />
              Vídeos
            </span>

            <VideoUploadZone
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
        selectedWithDuration ? (
          <div className="flex flex-col gap-5 rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <VideoPreviewCard
              name={selectedWithDuration.name}
              size={selectedWithDuration.size}
              duration={selectedWithDuration.duration}
              previewUrl={selectedWithDuration.previewUrl}
              label="Pré-visualização do vídeo original"
            />

            <QualitySelector
              value={quality}
              originalSize={selectedWithDuration.size}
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
            <CompressionProgressPanel progress={progress} />
          </div>
        ) : null}

        {appState === "completed" && result && resultPreviewUrl ? (
          <div className="rounded-2xl bg-surface p-5 ring-1 ring-foreground/8 sm:p-7">
            <CompressionResultCard
              result={result}
              previewUrl={resultPreviewUrl}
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
