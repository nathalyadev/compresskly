"use client";

import { useId } from "react";

import {
  IMAGE_QUALITY_HELP,
  MAX_IMAGE_QUALITY,
  MIN_IMAGE_QUALITY,
} from "@/lib/image-constants";
import { cn } from "@/lib/utils";
import type { ImageOutputFormat } from "@/types/image";

interface ImageQualitySliderProps {
  value: number;
  format: ImageOutputFormat;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function ImageQualitySlider({
  value,
  format,
  disabled = false,
  onChange,
}: ImageQualitySliderProps) {
  const inputId = useId();
  const help = IMAGE_QUALITY_HELP[format];
  const label =
    format === "png" ? "Nível de compressão PNG" : "Qualidade da compressão";

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          {label}
        </label>
        <span
          className="rounded-lg bg-muted px-2.5 py-1 text-sm font-semibold tabular-nums text-foreground"
          aria-live="polite"
        >
          {value}
        </span>
      </div>

      <input
        id={inputId}
        type="range"
        min={MIN_IMAGE_QUALITY}
        max={MAX_IMAGE_QUALITY}
        step={1}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuemin={MIN_IMAGE_QUALITY}
        aria-valuemax={MAX_IMAGE_QUALITY}
        aria-valuenow={value}
        aria-label={label}
        className={cn(
          "h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary",
          "[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary",
          "[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary",
          disabled && "cursor-not-allowed opacity-60",
        )}
      />

      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{MIN_IMAGE_QUALITY}</span>
        <span>{MAX_IMAGE_QUALITY}</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {help}
      </p>
    </div>
  );
}
