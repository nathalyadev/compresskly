import type { ImageOutputFormat } from "@/types/image";

export const MAX_IMAGE_FILE_SIZE_MB = Number(
  process.env.NEXT_PUBLIC_MAX_IMAGE_FILE_SIZE_MB || 25,
);

export const MAX_IMAGE_FILE_SIZE_BYTES = MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024;

export const ACCEPTED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".avif",
] as const;

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/tiff",
  "image/avif",
] as const;

export const IMAGE_ACCEPT_ATTR = [
  ...ACCEPTED_IMAGE_EXTENSIONS,
  ...ACCEPTED_IMAGE_MIME_TYPES,
].join(",");

export const IMAGE_OUTPUT_FORMATS: {
  value: ImageOutputFormat;
  label: string;
  description: string;
  extension: string;
  mimeType: string;
}[] = [
  {
    value: "jpeg",
    label: "JPEG",
    description: "Boa compressão com perda, ideal para fotos",
    extension: "jpg",
    mimeType: "image/jpeg",
  },
  {
    value: "png",
    label: "PNG",
    description: "Sem perda de qualidade; maior tamanho em geral",
    extension: "png",
    mimeType: "image/png",
  },
  {
    value: "webp",
    label: "WebP",
    description: "Equilíbrio moderno entre qualidade e tamanho",
    extension: "webp",
    mimeType: "image/webp",
  },
  {
    value: "avif",
    label: "AVIF",
    description: "Maior compressão com boa qualidade visual",
    extension: "avif",
    mimeType: "image/avif",
  },
];

export const DEFAULT_IMAGE_OUTPUT_FORMAT: ImageOutputFormat = "webp";
export const DEFAULT_IMAGE_QUALITY = 80;
export const MIN_IMAGE_QUALITY = 1;
export const MAX_IMAGE_QUALITY = 100;

export const IMAGE_QUALITY_HELP: Record<ImageOutputFormat, string> = {
  jpeg: "Valores maiores preservam mais detalhes e geram arquivos maiores.",
  png: "PNG é sem perda. Este controle ajusta o nível de compressão (tamanho/velocidade), não a qualidade visual.",
  webp: "Valores maiores preservam mais detalhes e geram arquivos maiores.",
  avif: "Valores maiores preservam mais detalhes e geram arquivos maiores.",
};

export const IMAGE_ERROR_MESSAGES = {
  unsupported:
    "O arquivo enviado não é uma imagem suportada. Use JPG, PNG, WebP, GIF, BMP, TIFF ou AVIF.",
  tooLarge: `O arquivo excede o tamanho máximo permitido (${MAX_IMAGE_FILE_SIZE_MB} MB).`,
  empty: "O arquivo de imagem é obrigatório.",
  processingFailed: "Não foi possível processar a imagem. Tente novamente.",
  downloadFailed: "Não foi possível baixar a imagem processada. Tente novamente.",
  interrupted: "O processamento da imagem foi interrompido. Tente novamente.",
  generic: "Ocorreu um erro inesperado. Tente novamente.",
} as const;
