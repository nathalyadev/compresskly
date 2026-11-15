"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

type ErrorModuleProps = {
  onRetry?: () => void;
};

export function ErrorModule({ onRetry }: ErrorModuleProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center sm:gap-8 sm:px-6 md:py-16">
      <Image
        src="/images/error/error.svg"
        alt="Ilustração de erro inesperado"
        width={1726}
        height={911}
        className="h-auto w-full max-w-[min(90vw,520px)]"
        priority
      />

      <div className="flex max-w-md flex-col gap-2 sm:gap-3">
        <h1 className="font-dm-serif-display text-[clamp(1.75rem,4vw,2.5rem)] leading-tight">
          Algo deu errado
        </h1>
        <p className="text-gray-text text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed">
          Ocorreu um erro inesperado ao carregar esta página. Tente novamente
          ou volte para o início.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <Button
            size="lg"
            className="px-6 py-5 text-sm sm:px-8 sm:py-6 sm:text-base"
            onClick={onRetry}
          >
            Tentar novamente
          </Button>
        ) : null}
        <Button
          asChild
          variant="outline"
          size="lg"
          className="px-6 py-5 text-sm sm:px-8 sm:py-6 sm:text-base"
        >
          <Link href="/">Voltar ao início</Link>
        </Button>
      </div>
    </section>
  );
}
