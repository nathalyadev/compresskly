"use client";

import Image from "next/image";

import { useTheme } from "next-themes";
import { type ReactNode } from "react";

import { FiInfo, FiLock } from "react-icons/fi";
import { TbBrush, TbShieldCheck } from "react-icons/tb";

import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

import type { IconType } from "react-icons";

type ThemeOption = "light" | "dark";

function SettingsRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: IconType;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-(--settings-card-border) bg-surface px-5 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-6">
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
        <div
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#0b3b45]/30 text-cream"
          aria-hidden
        >
          <Icon className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-base font-semibold text-(--settings-accent)">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-gray-text">
            {description}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-start sm:justify-end">
        {children}
      </div>
    </div>
  );
}

function ThemeSegmentedControl({
  value,
  onChange,
}: {
  value: ThemeOption;
  onChange: (value: ThemeOption) => void;
}) {
  return (
    <div
      className="inline-flex rounded-full bg-(--settings-segment-bg) p-1 text-sm font-medium"
      role="group"
      aria-label="Tema da interface"
    >
      <button
        type="button"
        onClick={() => onChange("light")}
        className={cn(
          "rounded-full px-5 py-2 transition-colors",
          value === "light"
            ? "bg-[#0b3b45] text-primary-foreground shadow-sm"
            : "text-gray-text hover:text-foreground",
        )}
      >
        Claro
      </button>
      <button
        type="button"
        onClick={() => onChange("dark")}
        className={cn(
          "rounded-full px-5 py-2 transition-colors",
          value === "dark"
            ? "bg-[#0b3b45] text-primary-foreground shadow-sm"
            : "text-gray-text hover:text-foreground",
        )}
      >
        Escuro
      </button>
    </div>
  );
}

export const SettingsModule = () => {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();

  const activeTheme: ThemeOption =
    hydrated && theme === "dark" ? "dark" : "light";

  return (
    <section className="relative flex-1 overflow-hidden px-[30px] py-8">
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-2 sm:gap-3">
          <h1 className="text-[clamp(1.75rem,5vw,3rem)] leading-tight font-dm-serif-display text-foreground">
            Configurações
          </h1>
          <p className="max-w-2xl text-[clamp(0.95rem,2.5vw,1.125rem)] leading-relaxed text-gray-text">
            Personalize sua experiência com o Compresskly.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <SettingsRow
            icon={TbBrush}
            title="Aparência"
            description="Escolha o tema da sua preferência."
          >
            <ThemeSegmentedControl
              value={activeTheme}
              onChange={(value) => setTheme(value)}
            />
          </SettingsRow>

          <SettingsRow
            icon={TbShieldCheck}
            title="Privacidade e Segurança"
            description="Seus arquivos são processados com segurança e não são armazenados."
          >
            <span className="inline-flex items-center gap-2 text-sm text-gray-text">
              <FiLock aria-hidden className="size-4 shrink-0" />
              Seguro
            </span>
          </SettingsRow>

          <SettingsRow
            icon={FiInfo}
            title="Sobre o Compresskly"
            description="Conheça mais sobre o nosso aplicativo."
          >
            <span className="text-sm text-gray-text">Versão 1.0.0</span>
          </SettingsRow>
        </div>
      </div>
    </section>
  );
};
