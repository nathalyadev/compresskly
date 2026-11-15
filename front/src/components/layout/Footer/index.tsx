import Link from "next/link";

import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card h-15">
      <div className="px-4 py-4 text-sm text-muted-foreground sm:px-6">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. Todos os direitos reservados.
          Desenvolvido por{" "}
          <Link
            href="https://nathalyadev.vercel.app"
            target="_blank"
            className="text-primary decoration-auto hover:underline"
          >
            Nathálya Souza
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
