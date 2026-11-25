"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { useLanguageStore } from "@/store/language-store";
import { authContent } from "@/lib/i18n/auth-content";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const language = useLanguageStore((state) => state.language);
  const t = authContent[language];
  const pathname = usePathname();
  // El registro necesita más aire: avatar + grid de 2 columnas + checklist.
  const isWideForm = pathname === "/register";

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Misma foto de fondo que la landing (HeroSection), con un velo oscuro
          para que el formulario y los textos claros se lean bien. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 transform-gpu">
        <Image
          src="/hero-izalco.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/40 to-black/65"
      />

      <header className="flex items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-medium text-white/85 drop-shadow-sm transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.backHome}
        </Link>

        <LanguageSwitch />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className={`w-full rounded-3xl border border-white/20 bg-surface/95 p-6 shadow-2xl shadow-black/30 backdrop-blur-sm transition-[max-width] duration-300 sm:p-8 ${
            isWideForm ? "max-w-xl" : "max-w-md"
          }`}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
