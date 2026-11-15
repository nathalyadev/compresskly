"use client";

import { useEffect } from "react";

import { ErrorModule } from "@/modules/error";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorModule onRetry={retry} />;
}
