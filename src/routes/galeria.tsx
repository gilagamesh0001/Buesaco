import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Layout } from "@/components/Layout";
import { loadJSON } from "@/lib/torneo";
import "photoswipe/style.css";

type Photo = { src: string; thumb: string; w: number; h: number; alt?: string };

export const Route = createFileRoute("/galeria")({
  head: () => ({ meta: [{ title: "Galería · Buesaco 2026" }] }),
  component: GaleriaPage,
});

function GaleriaPage() {
  const { data } = useQuery({ queryKey: ["galeria"], queryFn: () => loadJSON<Photo[]>("/data/galeria.json") });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!data || !ref.current) return;
    let lightbox: { destroy: () => void } | null = null;
    (async () => {
      const PhotoSwipeLightbox = (await import("photoswipe/lightbox")).default;
      const lb = new PhotoSwipeLightbox({
        gallery: ref.current!,
        children: "a",
        pswpModule: () => import("photoswipe"),
      });
      lb.init();
      lightbox = lb as unknown as { destroy: () => void };
    })();
    return () => { lightbox?.destroy(); };
  }, [data]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Galería <span className="text-primary">de Fotos</span></h1>
        <p className="mt-2 text-muted-foreground">Toca cualquier foto para verla en pantalla completa con zoom.</p>

        {!data && (
          <div className="mt-8 columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="break-inside-avoid mb-4">
                <div className="w-full rounded-xl bg-surface animate-pulse" style={{ height: 150 + (i % 3) * 80 }} />
              </div>
            ))}
          </div>
        )}
        {data && data.length === 0 && (
          <div className="mt-16 text-center text-muted-foreground">Aún no hay fotos publicadas.</div>
        )}
        <div ref={ref} className="mt-8 columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {data?.map((p, i) => (
            <a
              key={i}
              href={p.src}
              data-pswp-width={p.w}
              data-pswp-height={p.h}
              target="_blank"
              rel="noreferrer"
              className="block break-inside-avoid overflow-hidden rounded-xl border border-border bg-surface hover:border-primary transition group"
            >
              <img
                src={p.thumb}
                alt={p.alt ?? `Foto ${i + 1}`}
                loading="lazy"
                decoding="async"
                className="w-full h-auto group-hover:scale-105 transition duration-500"
              />
            </a>
          ))}
        </div>
      </div>
    </Layout>
  );
}
