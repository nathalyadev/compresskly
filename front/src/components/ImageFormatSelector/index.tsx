"use client";

import { Label, RadioGroup, RadioGroupItem } from "@/components/ui/components";
import { IMAGE_OUTPUT_FORMATS } from "@/lib/image-constants";
import { cn } from "@/lib/utils";
import type { ImageOutputFormat } from "@/types/image";

interface ImageFormatSelectorProps {
  value: ImageOutputFormat;
  disabled?: boolean;
  onChange: (value: ImageOutputFormat) => void;
}

export function ImageFormatSelector({
  value,
  disabled = false,
  onChange,
}: ImageFormatSelectorProps) {
  return (
    <fieldset className="w-full" disabled={disabled}>
      <legend className="mb-3 text-sm font-medium text-foreground">
        Formato de saída
      </legend>
      <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as ImageOutputFormat)}
        className="grid gap-2 sm:grid-cols-2"
        disabled={disabled}
        aria-label="Formato de saída"
      >
        {IMAGE_OUTPUT_FORMATS.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors",
                checked
                  ? "border-primary bg-accent"
                  : "border-border bg-card hover:bg-muted/60",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <RadioGroupItem
                value={option.value}
                id={`image-format-${option.value}`}
                className="mt-1"
              />
              <span className="min-w-0">
                <Label
                  htmlFor={`image-format-${option.value}`}
                  className="cursor-pointer"
                >
                  {option.label}
                </Label>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {option.description}
                </span>
              </span>
            </label>
          );
        })}
      </RadioGroup>
    </fieldset>
  );
}
