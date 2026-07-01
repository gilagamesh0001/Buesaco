import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Layout } from "@/components/Layout";
import { Skeleton } from "@/components/ui/skeleton";
import { loadJSON, resolverBracket, type Bracket, type BracketMatch, type Equipo, type Partido } from "@/lib/torneo";

type PartidosData = { grupos: Record<string, string[]>; partidos: Partido[] };

export const Route = createFileRoute("/programacion")({
  head: () => ({ meta: [{ title: "Programación · Buesaco 2026" }] }),
  component: ProgramacionPage,
});

const estadoBadge = {
  pendiente: "bg-muted text-muted-foreground",
  en_juego: "bg-secondary text-secondary-foreground animate-pulse",
  finalizado: "bg-primary text-primary-foreground",
} as const;

const estadoLabel = { pendiente: "Pendiente", en_juego: "En juego", finalizado: "Final" } as const;

export function MatchRow({
  hora, localNom, visNom, localEsc, visEsc, gl, gv, estado,
}: {
  hora: string; localNom: string; visNom: string; localEsc?: string; visEsc?: string;
  gl: number | null; gv: number | null; estado: keyof typeof estadoLabel;
}) {
  const finalizado = estado === "finalizado";
  const gana = finalizado && gl != null && gv != null;
  const lWin = gana && gl! > gv!;
  const vWin = gana && gv! > gl!;
  return (
    <div className={`flex items-center gap-2 sm:gap-3 rounded-xl border p-3 bg-surface transition ${
      estado === "en_juego" ? "border-secondary/60 shadow-[0_0_20px_-8px_var(--secondary)]" : "border-border hover:border-primary/50"
    }`}>
      <div className="text-xs font-mono text-muted-foreground w-10 sm:w-14 shrink-0">{hora}</div>
      <div className="flex-1 flex items-center justify-end gap-2 min-w-0">
        <span className={`truncate text-right text-sm sm:text-base ${lWin ? "font-bold text-primary" : "font-medium"}`}>{localNom}</span>
        {localEsc && <img src={localEsc} alt="" className="w-6 h-6 sm:w-7 sm:h-7 rounded shrink-0" loading="lazy" />}
      </div>
      <div className="px-2 sm:px-3 py-1 rounded-md bg-surface-2 font-display text-base sm:text-lg tabular-nums min-w-[54px] sm:min-w-[60px] text-center">
        {gl ?? "-"} : {gv ?? "-"}
      </div>
      <div className="flex-1 flex items-center gap-2 min-w-0">
        {visEsc && <img src={visEsc} alt="" className="w-6 h-6 sm:w-7 sm:h-7 rounded shrink-0" loading="lazy" />}
        <span className={`truncate text-sm sm:text-base ${vWin ? "font-bold text-primary" : "font-medium"}`}>{visNom}</span>
      </div>
      <span className={`hidden sm:inline-block text-[10px] uppercase tracking-widest px-2 py-1 rounded ${estadoBadge[estado]}`}>
        {estadoLabel[estado]}
      </span>
    </div>
  );
}

type Item = { fase: string; faseKey: string; fecha: string; hora: string; local?: string; visitante?: string; gl: number | null; gv: number | null; estado: BracketMatch["estado"] };

function ProgramacionPage() {
  const eq = useQuery({ queryKey: ["equipos"], queryFn: () => loadJSON<Equipo[]>("/data/equipos.json") });
  const pa = useQuery({ queryKey: ["partidos"], queryFn: () => loadJSON<PartidosData>("/data/partidos.json") });
  const br = useQuery({ queryKey: ["bracket"], queryFn: async () => resolverBracket(await loadJSON<Bracket>("/data/bracket.json")) });
  const [filtro, setFiltro] = useState<"todos" | "grupos" | "eliminacion" | "hoy">("todos");

  const eqMap = useMemo(() => Object.fromEntries((eq.data ?? []).map((e) => [e.id, e])), [eq.data]);

  const items = useMemo<Item[]>(() => {
    const arr: Item[] = [];
    pa.data?.partidos.forEach((p) => arr.push({ fase: `Grupo ${p.grupo}`, faseKey: "grupos", fecha: p.fecha, hora: p.hora, local: p.local, visitante: p.visitante, gl: p.golesLocal, gv: p.golesVisitante, estado: p.estado }));
    br.data?.octavos.forEach((m) => arr.push({ fase: "Octavos", faseKey: "eliminacion", fecha: m.fecha, hora: m.hora, local: m.local, visitante: m.visitante, gl: m.golesLocal, gv: m.golesVisitante, estado: m.estado }));
    br.data?.cuartos.forEach((m) => arr.push({ fase: "Cuartos", faseKey: "eliminacion", fecha: m.fecha, hora: m.hora, local: m.local, visitante: m.visitante, gl: m.golesLocal, gv: m.golesVisitante, estado: m.estado }));
    br.data?.semifinales.forEach((m) => arr.push({ fase: "Semifinal", faseKey: "eliminacion", fecha: m.fecha, hora: m.hora, local: m.local, visitante: m.visitante, gl: m.golesLocal, gv: m.golesVisitante, estado: m.estado }));
    if (br.data) { const f = br.data.final; arr.push({ fase: "Final", faseKey: "eliminacion", fecha: f.fecha, hora: f.hora, local: f.local, visitante: f.visitante, gl: f.golesLocal, gv: f.golesVisitante, estado: f.estado }); }
    return arr;
  }, [pa.data, br.data]);

  const hoy = new Date().toISOString().slice(0, 10);
  const filtered = useMemo(() => items.filter((it) => {
    if (filtro === "grupos") return it.faseKey === "grupos";
    if (filtro === "eliminacion") return it.faseKey === "eliminacion";
    if (filtro === "hoy") return it.fecha === hoy;
    return true;
  }), [items, filtro, hoy]);

  const porFecha = useMemo(() => filtered.reduce<Record<string, Item[]>>((acc, it) => {
    (acc[it.fecha] ||= []).push(it); return acc;
  }, {}), [filtered]);
  const fechas = Object.keys(porFecha).sort();

  const loading = pa.isLoading || br.isLoading;

  const tabs = [
    { k: "todos", l: "Todos" },
    { k: "hoy", l: "Hoy" },
    { k: "grupos", l: "Grupos" },
    { k: "eliminacion", l: "Eliminación" },
  ] as const;

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Programación <span className="text-primary">General</span></h1>
        <p className="mt-2 text-muted-foreground">Todos los partidos del torneo, organizados por día.</p>

        <div role="tablist" className="mt-6 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {tabs.map((t) => (
            <button
              key={t.k}
              role="tab"
              aria-selected={filtro === t.k}
              onClick={() => setFiltro(t.k)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${
                filtro === t.k
                  ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
                  : "bg-surface border border-border text-muted-foreground hover:text-primary hover:border-primary"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        {loading && (
          <div className="mt-8 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        )}

        {!loading && fechas.length === 0 && (
          <div className="mt-16 text-center text-muted-foreground">No hay partidos para este filtro.</div>
        )}

        <div className="mt-8 space-y-8">
          {fechas.map((f) => (
            <div key={f}>
              <h2 className="sticky top-16 z-20 bg-background/85 backdrop-blur-md py-2 font-display text-xl md:text-2xl text-primary border-l-4 border-primary pl-3">
                {new Date(f + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
              </h2>
              <div className="mt-3 space-y-2">
                {porFecha[f].sort((a, b) => a.hora.localeCompare(b.hora)).map((it, i) => (
                  <div key={i}>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{it.fase}</div>
                    <MatchRow
                      hora={it.hora}
                      localNom={it.local ? eqMap[it.local]?.nombre ?? "Por definir" : "Por definir"}
                      visNom={it.visitante ? eqMap[it.visitante]?.nombre ?? "Por definir" : "Por definir"}
                      localEsc={it.local ? eqMap[it.local]?.escudo : undefined}
                      visEsc={it.visitante ? eqMap[it.visitante]?.escudo : undefined}
                      gl={it.gl} gv={it.gv} estado={it.estado}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
