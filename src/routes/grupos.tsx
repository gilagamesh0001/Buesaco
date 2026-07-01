import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import { loadJSON, calcularTabla, type Equipo, type Partido } from "@/lib/torneo";

type PartidosData = { grupos: Record<string, string[]>; partidos: Partido[] };

export const Route = createFileRoute("/grupos")({
  head: () => ({ meta: [{ title: "Grupos · Buesaco 2026" }] }),
  component: GruposPage,
});

function GruposPage() {
  const eq = useQuery({ queryKey: ["equipos"], queryFn: () => loadJSON<Equipo[]>("/data/equipos.json") });
  const pa = useQuery({ queryKey: ["partidos"], queryFn: () => loadJSON<PartidosData>("/data/partidos.json") });

  const equipos = eq.data ?? [];
  const data = pa.data;
  const eqMap = Object.fromEntries(equipos.map((e) => [e.id, e]));

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Tabla de <span className="text-primary">Grupos</span></h1>
        <p className="mt-2 text-muted-foreground">Posiciones actualizadas según resultados de la fase de grupos.</p>
        {!data && (
          <div className="mt-8 grid md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-primary" /> Clasifica a octavos</span>
        </div>
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          {data && Object.entries(data.grupos).map(([g, ids]) => {
            const partidos = data.partidos.filter((p) => p.grupo === g);
            const tabla = calcularTabla(ids, partidos);
            return (
              <div key={g} className="rounded-2xl border border-border bg-surface overflow-hidden">
                <div className="bg-primary text-primary-foreground px-5 py-3 font-display text-2xl">Grupo {g}</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-surface-2 text-muted-foreground uppercase text-[10px] tracking-widest">
                      <tr>
                        <th className="text-left px-4 py-2">Equipo</th>
                        <th className="px-2 py-2">PJ</th><th className="px-2 py-2">PG</th><th className="px-2 py-2">PE</th><th className="px-2 py-2">PP</th>
                        <th className="px-2 py-2">GF</th><th className="px-2 py-2">GC</th><th className="px-2 py-2">DG</th>
                        <th className="px-2 py-2 text-primary">PTS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tabla.map((r, i) => (
                        <tr key={r.equipo} className={`border-t border-border ${i < 2 ? "bg-primary/5" : ""}`}>
                          <td className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              <span className={`w-5 text-center text-xs font-bold ${i < 2 ? "text-primary" : "text-muted-foreground"}`}>{i + 1}</span>
                              <img src={eqMap[r.equipo]?.escudo} alt="" className="w-6 h-6 rounded" loading="lazy" />
                              <span className="font-medium truncate">{eqMap[r.equipo]?.nombre}</span>
                            </div>
                          </td>
                          <td className="text-center px-2 py-2">{r.PJ}</td>
                          <td className="text-center px-2 py-2">{r.PG}</td>
                          <td className="text-center px-2 py-2">{r.PE}</td>
                          <td className="text-center px-2 py-2">{r.PP}</td>
                          <td className="text-center px-2 py-2">{r.GF}</td>
                          <td className="text-center px-2 py-2">{r.GC}</td>
                          <td className="text-center px-2 py-2">{r.DG > 0 ? `+${r.DG}` : r.DG}</td>
                          <td className="text-center px-2 py-2 font-bold text-primary">{r.PTS}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
