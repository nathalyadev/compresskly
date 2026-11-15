"use client";

import { useRouter } from "next/navigation";

import { FiDownload, FiMoreVertical, FiPlus } from "react-icons/fi";

import { Button } from "@/components/ui/button";
import { formatBytes, formatPercent } from "@/lib/utils";

type CompressedVideo = {
  id: string;
  name: string;
  originalSize: number;
  compressedSize: number;
  reductionPercent: number;
  createdAtLabel: string;
};

const MOCK_VIDEOS: CompressedVideo[] = [
  {
    id: "1",
    name: "video-projeto.mp4",
    originalSize: 26_004_685,
    compressedSize: 6_396_314,
    reductionPercent: 75,
    createdAtLabel: "Hoje, 14:32",
  },
  {
    id: "2",
    name: "video-projeto.mp4",
    originalSize: 26_004_685,
    compressedSize: 6_396_314,
    reductionPercent: 75,
    createdAtLabel: "Hoje, 14:32",
  },
  {
    id: "3",
    name: "video-projeto.mp4",
    originalSize: 26_004_685,
    compressedSize: 6_396_314,
    reductionPercent: 75,
    createdAtLabel: "Hoje, 14:32",
  },
];

export const VideosModule = () => {
  const router = useRouter();
  const videos = MOCK_VIDEOS;

  return (
    <section className="flex-1 px-[30px] py-8">
      <div className="flex w-full flex-col gap-8">
        <div className="flex flex-col gap-2 sm:gap-3">
          <h1 className="text-[clamp(1.75rem,5vw,3rem)] leading-tight font-dm-serif-display">
            Vídeos
          </h1>
          <p className="max-w-2xl text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed text-gray-text">
            Reduza o tamanho dos seus arquivos mantendo a melhor qualidade
            visual. Ideal para compartilhar, enviar e armazenar com mais
            facilidade.
          </p>
        </div>

        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
            <div className="h-16 w-16 rounded-xl bg-muted" aria-hidden />
            <div className="flex flex-col gap-1">
              <p className="font-dm-serif-display text-xl text-foreground">
                Nenhum vídeo ainda
              </p>
              <p className="max-w-sm text-sm text-gray-text">
                Comprima seu primeiro arquivo MP4 para vê-lo listado aqui.
              </p>
            </div>
            <Button
              size="lg"
              className="mt-2 px-6"
              onClick={() => router.push("/videos/compressao")}
            >
              <FiPlus aria-hidden /> Comprimir vídeo
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {videos.map((video) => (
              <li
                key={video.id}
                className="flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:gap-5 sm:px-5 sm:py-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div
                    className="h-14 w-14 shrink-0 rounded-xl bg-[#eceae6] sm:h-16 sm:w-16"
                    aria-hidden
                  />

                  <div className="min-w-0 flex flex-col gap-1">
                    <p
                      className="truncate text-base font-semibold text-primary"
                      title={video.name}
                    >
                      {video.name}
                    </p>
                    <p className="text-sm text-gray-text">
                      {formatBytes(video.originalSize)}{"  "}
                      {formatBytes(video.compressedSize)}{"  "}
                      {formatPercent(video.reductionPercent, 0)} de redução
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-4">
                  <span className="text-sm text-gray-text">
                    {video.createdAtLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      className="gap-2 rounded-xl bg-[#eceae6] px-4 text-foreground hover:bg-[#e2dfd9]"
                    >
                      <FiDownload aria-hidden /> Baixar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      className="text-gray-text hover:bg-muted hover:text-foreground"
                      aria-label={`Mais opções para ${video.name}`}
                    >
                      <FiMoreVertical aria-hidden />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
