import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import { loadJSON, type Equipo } from "@/lib/torneo";

export const Route = createFileRoute("/equipos")({
  head: () => ({ meta: [{ title: "Equipos · Buesaco 2026" }] }),
  component: EquiposPage,
});

function EquiposPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["equipos"],
    queryFn: () => loadJSON<Equipo[]>("/data/equipos.json"),
  });
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    if (!term) return data;
    return data.filter((e) => e.nombre.toLowerCase().includes(term) || e.ciudad.toLowerCase().includes(term));
  }, [data, q]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Equipos <span className="text-primary">Participantes</span></h1>
        <p className="mt-2 text-muted-foreground">16 clubes representando lo mejor del fútbol infantil del sur occidente.</p>

        <div className="mt-6 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o ciudad..."
            aria-label="Buscar equipos"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface border border-border focus:border-primary focus:outline-none text-sm"
          />
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {isLoading && Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-surface p-5">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 mt-4 w-3/4" />
              <Skeleton className="h-3 mt-2 w-1/2" />
            </div>
          ))}
          {filtered.map((e) => (
            <div key={e.id} className="group rounded-2xl border border-border bg-surface p-5 hover:border-primary hover:shadow-[var(--shadow-glow)] transition">
              <div className="aspect-square rounded-xl bg-surface-2 grid place-items-center overflow-hidden">
                <img src={e.escudo} alt={e.nombre} className="w-3/4 h-3/4 object-contain group-hover:scale-110 transition" loading="lazy" />
              </div>
              <div className="mt-4">
                <div className="font-display text-lg leading-tight">{e.nombre}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{e.ciudad}</div>
              </div>
            </div>
          ))}
          {!isLoading && filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              Sin resultados para <span className="text-primary font-semibold">"{q}"</span>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
