import { APP_NAME } from "@/lib/constants";
import { SettingsModule } from "@/modules/settings";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Configurações — ${APP_NAME}`,
  description: "Personalize sua experiência com o Compresskly.",
};

export default function ConfiguracoesPage() {
  return <SettingsModule />;
}