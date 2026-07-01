import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { loadJSON, resolverBracket, type Bracket, type BracketMatch, type Equipo } from "@/lib/torneo";

export const Route = createFileRoute("/bracket")({
  head: () => ({ meta: [{ title: "Llaves · Buesaco 2026" }] }),
  component: BracketPage,
});

function MatchCard({ m, eqMap, big }: { m: BracketMatch; eqMap: Record<string, Equipo>; big?: boolean }) {
  const localGanador = m.estado === "finalizado" && (m.golesLocal ?? 0) > (m.golesVisitante ?? 0);
  const visGanador = m.estado === "finalizado" && (m.golesVisitante ?? 0) > (m.golesLocal ?? 0);
  const Row = ({ id, gol, ganador }: { id?: string; gol: number | null; ganador: boolean }) => (
    <div className={`flex items-center gap-2 px-3 py-2 ${ganador ? "bg-primary/15" : ""}`}>
      {id && eqMap[id] ? (
        <>
          <img src={eqMap[id].escudo} alt="" className="w-5 h-5 rounded shrink-0" />
          <span className={`flex-1 truncate text-sm ${ganador ? "font-bold text-primary" : ""}`}>{eqMap[id].nombre}</span>
        </>
      ) : (
        <span className="flex-1 text-sm italic text-muted-foreground">Por definir</span>
      )}
      <span className="font-display tabular-nums w-6 text-right">{gol ?? "-"}</span>
    </div>
  );
  return (
    <div className={`rounded-lg border border-border bg-surface overflow-hidden shadow-[var(--shadow-card)] ${big ? "w-72" : "w-60"}`}>
      <div className="px-3 py-1 bg-surface-2 text-[10px] uppercase tracking-widest text-muted-foreground flex justify-between">
        <span>{m.hora}</span><span>{m.estado === "finalizado" ? "Final" : m.estado === "en_juego" ? "En juego" : "Pendiente"}</span>
      </div>
      <Row id={m.local} gol={m.golesLocal} ganador={localGanador} />
      <div className="border-t border-border" />
      <Row id={m.visitante} gol={m.golesVisitante} ganador={visGanador} />
    </div>
  );
}

function BracketPage() {
  const eq = useQuery({ queryKey: ["equipos"], queryFn: () => loadJSON<Equipo[]>("/data/equipos.json") });
  const br = useQuery({ queryKey: ["bracket"], queryFn: async () => resolverBracket(await loadJSON<Bracket>("/data/bracket.json")) });
  const eqMap = Object.fromEntries((eq.data ?? []).map((e) => [e.id, e]));

  const Col = ({ title, items, gap = "gap-4" }: { title: string; items: BracketMatch[]; gap?: string }) => (
    <div className="flex flex-col">
      <div className="font-display text-lg text-primary mb-3 text-center">{title}</div>
      <div className={`flex flex-col ${gap} justify-around flex-1`}>
        {items.map((m) => <MatchCard key={m.id} m={m} eqMap={eqMap} />)}
      </div>
    </div>
  );

  const campeon = br.data && br.data.final.estado === "finalizado"
    ? ((br.data.final.golesLocal ?? 0) > (br.data.final.golesVisitante ?? 0) ? br.data.final.local : br.data.final.visitante)
    : undefined;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-display text-5xl md:text-6xl">Llaves del <span className="text-primary">Torneo</span></h1>
        <p className="mt-2 text-muted-foreground">Cuando se actualizan los marcadores, los ganadores avanzan automáticamente.</p>

        {campeon && eqMap[campeon] && (
          <div className="mt-8 rounded-2xl border-2 border-primary bg-gradient-to-r from-primary/20 to-secondary/20 p-6 flex items-center gap-4">
            <div className="text-5xl">🏆</div>
            <div>
              <div className="text-xs uppercase tracking-widest text-primary">Campeón</div>
              <div className="font-display text-3xl">{eqMap[campeon].nombre}</div>
            </div>
          </div>
        )}

        <div className="mt-4 lg:hidden text-xs text-muted-foreground italic">← Desliza para ver todas las llaves →</div>

        <div className="mt-6 overflow-x-auto pb-4 -mx-4 px-4 snap-x">
          <div className="min-w-[1100px] grid grid-cols-[1fr_1fr_1fr_auto] gap-6">
            {br.data && (
              <>
                <Col title="Octavos" items={br.data.octavos} gap="gap-3" />
                <Col title="Cuartos" items={br.data.cuartos} gap="gap-10" />
                <Col title="Semifinales" items={br.data.semifinales} gap="gap-24" />
                <div className="flex flex-col">
                  <div className="font-display text-lg text-primary mb-3 text-center">Final</div>
                  <div className="flex-1 flex items-center">
                    <MatchCard m={br.data.final} eqMap={eqMap} big />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
