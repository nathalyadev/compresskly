import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function NotFoundModule() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center sm:gap-8 sm:px-6 md:py-16">
      <Image
        src="/images/error/not-found.svg"
        alt="Ilustração de página não encontrada"
        width={1231}
        height={653}
        className="h-auto w-full max-w-[min(90vw,520px)]"
        priority
      />

      <div className="flex max-w-md flex-col gap-2 sm:gap-3">
        <h1 className="font-dm-serif-display text-[clamp(1.75rem,4vw,2.5rem)] leading-tight">
          Página não encontrada
        </h1>
        <p className="text-gray-text text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed">
          A página que você procura não existe ou foi movida. Verifique o
          endereço ou volte para o início.
        </p>
      </div>

      <Button asChild size="lg" className="px-6 py-5 text-sm sm:px-8 sm:py-6 sm:text-base">
        <Link href="/">Voltar ao início</Link>
      </Button>
    </section>
  );
}
