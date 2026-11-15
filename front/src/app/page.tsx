import { HomeModule } from "@/modules/home";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${APP_NAME} — Compressão de vídeos MP4`,
  description: APP_DESCRIPTION,
};

export default function HomePage() {
  return <HomeModule />;
}
