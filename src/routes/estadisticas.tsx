import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { loadJSON, type Equipo } from "@/lib/torneo";

type Stats = {
  goleadores: { jugador: string; equipo: string; goles: number }[];
  vallaMenosVencida: { equipo: string; golesRecibidos: number; partidos: number }[];
  fairPlay: { equipo: string; amarillas: number; rojas: number }[];
  generales: { totalGoles: number; totalPartidos: number; totalAmarillas: number; totalRojas: number };
};

export const Route = createFileRoute("/estadisticas")({
  head: () => ({ meta: [{ title: "Estadísticas · Buesaco 2026" }] }),
  component: StatsPage,
});

function StatsPage() {
  const eq = useQuery({ queryKey: ["equipos"], queryFn: () => loadJSON<Equipo[]>("/data/equipos.json") });
  const st = useQuery({ queryKey: ["stats"], queryFn: () => loadJSON<Stats>("/data/estadisticas.json") });
  const eqMap = Object.fromEntries((eq.data ?? []).map((e) => [e.id, e]));
  const s = st.data;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Estadísticas <span className="text-primary">del Torneo</span></h1>

        {s && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { k: "Goles", v: s.generales.totalGoles, c: "text-primary" },
              { k: "Partidos", v: s.generales.totalPartidos, c: "text-foreground" },
              { k: "T. Amarillas", v: s.generales.totalAmarillas, c: "text-primary" },
              { k: "T. Rojas", v: s.generales.totalRojas, c: "text-secondary" },
            ].map((x) => (
              <div key={x.k} className="rounded-2xl border border-border bg-surface p-5">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{x.k}</div>
                <div className={`font-display text-5xl mt-1 ${x.c}`}>{x.v}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          <Card title="⚽ Goleadores">
            <ol className="divide-y divide-border">
              {s?.goleadores.map((g, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className="font-display text-2xl text-primary w-6">{i + 1}</span>
                  <img src={eqMap[g.equipo]?.escudo} alt="" className="w-8 h-8 rounded" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{g.jugador}</div>
                    <div className="text-xs text-muted-foreground truncate">{eqMap[g.equipo]?.nombre}</div>
                  </div>
                  <div className="font-display text-2xl">{g.goles}</div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="🥅 Valla Menos Vencida">
            <ol className="divide-y divide-border">
              {s?.vallaMenosVencida.map((v, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className="font-display text-2xl text-primary w-6">{i + 1}</span>
                  <img src={eqMap[v.equipo]?.escudo} alt="" className="w-8 h-8 rounded" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{eqMap[v.equipo]?.nombre}</div>
                    <div className="text-xs text-muted-foreground">{v.partidos} partidos</div>
                  </div>
                  <div className="font-display text-2xl">{v.golesRecibidos}</div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="🤝 Fair Play">
            <ol className="divide-y divide-border">
              {s?.fairPlay.map((f, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className="font-display text-2xl text-primary w-6">{i + 1}</span>
                  <img src={eqMap[f.equipo]?.escudo} alt="" className="w-8 h-8 rounded" />
                  <div className="flex-1 min-w-0 font-semibold truncate">{eqMap[f.equipo]?.nombre}</div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="px-2 py-1 rounded bg-primary/20 text-primary font-mono">{f.amarillas} TA</span>
                    <span className="px-2 py-1 rounded bg-secondary/20 text-secondary font-mono">{f.rojas} TR</span>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="📊 Promedio de goles">
            {s && (
              <div className="py-6 text-center">
                <div className="font-display text-7xl text-gradient-fire">
                  {(s.generales.totalGoles / Math.max(1, s.generales.totalPartidos)).toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground mt-2 uppercase tracking-widest">Goles por partido</div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-surface overflow-hidden">
      <div className="px-5 py-3 border-b border-border font-display text-xl">{title}</div>
      <div className="px-5">{children}</div>
    </div>
  );
}
