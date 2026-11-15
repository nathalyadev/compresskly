"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { GoVideo } from "react-icons/go";

import { Button } from "@/components/ui/button";

export const HomeModule = () => {
  const router = useRouter();
  return (
    <section className="flex-1 flex justify-between items-center px-4 py-8 sm:px-6 md:px-0">
      <div className="w-full max-w-2xl pl-0 md:pl-8 flex flex-col gap-5 sm:gap-6 md:gap-8">
        <div className="flex flex-col gap-2 sm:gap-3">
          <h1 className="text-[clamp(1.75rem,5vw,3rem)] leading-tight font-dm-serif-display">
            Compacte, otimize e <br className="hidden sm:block" />
            compartilhe com facilidade
          </h1>
          <span className="text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed font-normal text-gray-text max-w-xl">
            Comprima seus videos e imagens sem perder a qualidade, e{" "}
            <br className="hidden md:block" />
            tenha mais espaço no seu dispositivo.
          </span>
        </div>
        <Button
          size="lg"
          className="w-fit px-6 sm:px-8 py-5 sm:py-6 text-sm sm:text-base"
          onClick={() => router.push("/videos/compressao")}
        >
          <GoVideo /> Começar agora
        </Button>
      </div>

      <Image
        src="/images/home/background.svg"
        alt="logo"
        width={640}
        height={640}
        className="hidden md:block w-full max-w-[min(40vw,640px)] h-auto shrink-0"
        sizes="(min-width: 768px) 40vw, 0px"
        priority
      />
    </section>
  );
};
