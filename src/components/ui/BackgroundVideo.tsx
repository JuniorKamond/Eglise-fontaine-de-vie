"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  className?: string;
};

/** Vidéo d'ambiance en boucle silencieuse — respecte prefers-reduced-motion et s'affiche en fondu une fois prête */
export function BackgroundVideo({ src, className }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!reduce.matches);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || !videoRef.current) return;
    videoRef.current.play().catch(() => {
      // Autoplay bloqué par le navigateur : l'image d'arrière-plan reste affichée
    });
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 bg-nuit-profond transition-opacity duration-700",
        ready ? "opacity-100" : "opacity-0",
      )}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setReady(true)}
        onPlaying={() => setReady(true)}
        className={cn("h-full w-full object-cover", className)}
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
}
