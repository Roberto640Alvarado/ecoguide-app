"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BrandLogo, BrandWordmark } from "@/components/brand/brand-logo";
import { cn } from "@/lib/utils";
import { useLanguageStore } from "@/store/language-store";

const LOGO_SIZES = {
  sm: { ring: "h-16 w-16", logo: "h-9" },
  md: { ring: "h-24 w-24", logo: "h-14" },
  lg: { ring: "h-28 w-28", logo: "h-16" },
} as const;

type EcoLoaderSize = keyof typeof LOGO_SIZES;

/**
 * Registro global de loaders montados, para que en pantalla haya UN solo
 * logo de carga aunque varias partes de la página carguen a la vez (ej. el
 * mapa y la lista de áreas). Solo el primero registrado dibuja el logo; los
 * demás conservan su espacio vacío y toman el turno cuando el primero se
 * desmonta.
 */
let activeLoaderIds: string[] = [];
const loaderListeners = new Set<() => void>();

function notifyLoaderListeners() {
  loaderListeners.forEach((listener) => listener());
}

function registerLoader(id: string) {
  activeLoaderIds = [...activeLoaderIds, id];
  notifyLoaderListeners();

  return () => {
    activeLoaderIds = activeLoaderIds.filter((activeId) => activeId !== id);
    notifyLoaderListeners();
  };
}

function subscribeToLoaders(listener: () => void) {
  loaderListeners.add(listener);
  return () => {
    loaderListeners.delete(listener);
  };
}

function useIsPrimaryLoader(id: string): boolean {
  useEffect(() => registerLoader(id), [id]);

  return useSyncExternalStore(
    subscribeToLoaders,
    () => activeLoaderIds[0] === id,
    () => false,
  );
}

/** true una vez que pasaron `delayMs` desde el montaje (inmediato si es 0). */
function useDelayElapsed(delayMs: number): boolean {
  const [elapsed, setElapsed] = useState(delayMs === 0);

  useEffect(() => {
    if (delayMs === 0) return;
    const timer = setTimeout(() => setElapsed(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return elapsed;
}

/**
 * La carga a pantalla completa (rehidratar la sesión) casi siempre dura
 * menos que esto; con el retraso, en un refresh normal no aparece y el único
 * logo que se ve es el de la página que carga después.
 */
const FULL_SCREEN_DELAY_MS = 500;

interface EcoLoaderProps {
  /** Texto bajo la animación. Por defecto "Cargando" / "Loading". */
  message?: string;
  size?: EcoLoaderSize;
  /**
   * Ocupa toda la pantalla, centrado, y muestra también el nombre de marca
   * (ej. mientras se rehidrata la sesión al abrir la app).
   */
  fullScreen?: boolean;
  className?: string;
}

/** Tres puntos que "rebotan" escalonados después del mensaje. */
function LoadingDots({ animate }: { animate: boolean }) {
  return (
    <span className="ml-0.5 inline-flex gap-0.5" aria-hidden="true">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="inline-block h-1 w-1 rounded-full bg-current"
          animate={animate ? { y: [0, -3, 0], opacity: [0.4, 1, 0.4] } : undefined}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: dot * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

/**
 * Indicador de carga con el logo de EcoGuide (un arco verde gira alrededor
 * y el logo "respira"), para cargas de página o de sección en lugar del
 * spinner genérico. Para cargas pequeñas dentro de un botón, una fila de
 * tabla o un uploader se sigue usando Spinner/Loader2.
 *
 * Siempre hay un solo logo visible: si varias partes cargan a la vez, solo
 * la primera lo dibuja (ver registro de loaders arriba). En `fullScreen`
 * aparece con un pequeño retraso para no duplicarse con el loader de la
 * página en un refresh.
 *
 * Respeta `prefers-reduced-motion`: sin giro ni pulso, el logo queda quieto.
 */
export function EcoLoader({
  message,
  size = "md",
  fullScreen = false,
  className,
}: EcoLoaderProps) {
  const language = useLanguageStore((state) => state.language);
  const reduceMotion = useReducedMotion() ?? false;
  const label = message ?? (language === "en" ? "Loading" : "Cargando");
  const { ring, logo } = LOGO_SIZES[fullScreen ? "lg" : size];
  const isPrimary = useIsPrimaryLoader(useId());
  const delayElapsed = useDelayElapsed(fullScreen ? FULL_SCREEN_DELAY_MS : 0);
  const isVisible = isPrimary && delayElapsed;

  const containerClassName = cn(
    "flex flex-col items-center justify-center gap-3",
    fullScreen ? "min-h-screen bg-background" : "py-12",
    className,
  );

  if (!isVisible) {
    // Conserva el espacio (para que el contenido no salte) sin dibujar un
    // segundo logo.
    return (
      <div role="status" aria-label={label} className={containerClassName}>
        <div className={cn("invisible", ring)} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className={containerClassName}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
        className="flex flex-col items-center gap-3"
      >
        <div className={cn("relative flex items-center justify-center", ring)}>
          {/* Anillo con un arco en verde de marca que gira alrededor del logo. */}
          <motion.svg
            viewBox="0 0 100 100"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              strokeWidth="3"
              className="stroke-border"
            />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="72 217"
              className="stroke-accent"
            />
          </motion.svg>

          <motion.div
            animate={reduceMotion ? undefined : { scale: [1, 1.06, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <BrandLogo className={logo} />
          </motion.div>
        </div>

        {fullScreen && <BrandWordmark className="text-2xl text-foreground" />}
      </motion.div>

      <p className="inline-flex items-baseline text-sm font-medium text-muted">
        {label}
        <LoadingDots animate={!reduceMotion} />
      </p>
    </div>
  );
}
