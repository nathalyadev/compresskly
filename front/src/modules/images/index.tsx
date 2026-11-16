"use client";

import { useRouter } from "next/navigation";

import { FiPlus } from "react-icons/fi";

import { Button } from "@/components/ui/button";

export const ImagesModule = () => {
  const router = useRouter();

  return (
    <section className="flex-1 px-[30px] py-8">
      <div className="flex w-full flex-col gap-8">
        <div className="flex flex-col gap-2 sm:gap-3">
          <h1 className="text-[clamp(1.75rem,5vw,3rem)] leading-tight font-dm-serif-display">
            Imagens
          </h1>
          <p className="max-w-2xl text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed text-gray-text">
            Comprima e converta suas imagens para JPEG, PNG, WebP ou AVIF
            mantendo um bom equilíbrio entre qualidade e tamanho.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <div className="h-16 w-16 rounded-xl bg-muted" aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="font-dm-serif-display text-xl text-foreground">
              Nenhuma imagem ainda
            </p>
            <p className="max-w-sm text-sm text-gray-text">
              Comprima sua primeira imagem para vê-la listada aqui.
            </p>
          </div>
          <Button
            size="lg"
            className="mt-2 px-6"
            onClick={() => router.push("/imagens/compressao")}
          >
            <FiPlus aria-hidden /> Comprimir imagem
          </Button>
        </div>
      </div>
    </section>
  );
};
