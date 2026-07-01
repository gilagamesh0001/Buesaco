import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { loadJSON, type Equipo, type Partido } from "@/lib/torneo";
import { useCountdown } from "@/lib/useCountdown";
import { CalendarDays, MapPin, Trophy, Users, ArrowRight } from "lucide-react";

type PartidosData = { grupos: Record<string, string[]>; partidos: Partido[] };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zonal Baby Fútbol Buesaco 2026 — Inicio" },
      { name: "description", content: "1 al 7 de julio de 2026. Buesaco, Nariño. El mejor fútbol infantil del sur occidente." },
    ],
  }),
  component: Index,
});

function Index() {
  const cd = useCountdown("2026-07-01T09:00:00-05:00");
  const eq = useQuery({ queryKey: ["equipos"], queryFn: () => loadJSON<Equipo[]>("/data/equipos.json") });
  const pa = useQuery({ queryKey: ["partidos"], queryFn: () => loadJSON<PartidosData>("/data/partidos.json") });
  const eqMap = Object.fromEntries((eq.data ?? []).map((e) => [e.id, e]));

  const partidos = pa.data?.partidos ?? [];
  const enJuego = partidos.filter((p) => p.estado === "en_juego");
  const proximos = partidos
    .filter((p) => p.estado === "pendiente")
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    .slice(0, 3);

  return (
    <Layout>
      <section className="relative overflow-hidden bg-grid">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.88_0.18_95/0.18),transparent_60%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            2do Zonal · Festival de Festivales
          </div>
          <h1 className="mt-6 font-display text-5xl sm:text-6xl md:text-8xl leading-[0.9] tracking-wide">
            BABY <span className="text-gradient-fire">FÚTBOL</span><br />
            BUESACO <span className="text-primary">2026</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-muted-foreground">
            El mejor fútbol infantil del sur occidente en el corazón de Buesaco, Nariño. Categoría 2014-2015 Masculino.
          </p>

          {cd.ready && !cd.done && (
            <div className="mt-8 flex flex-wrap gap-2 sm:gap-3" aria-label="Cuenta regresiva para el inicio">
              {[
                { k: "Días", v: cd.d },
                { k: "Hrs", v: cd.h },
                { k: "Min", v: cd.m },
                { k: "Seg", v: cd.s },
              ].map((x) => (
                <div key={x.k} className="rounded-xl border border-primary/30 bg-surface px-4 py-2 min-w-[70px] text-center">
                  <div className="font-display text-3xl md:text-4xl text-primary tabular-nums">{String(x.v).padStart(2, "0")}</div>
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{x.k}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/programacion" preload="intent" className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-bold text-primary-foreground shadow-[var(--shadow-glow)] hover:opacity-90 transition">
              Ver programación <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/bracket" preload="intent" className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-6 py-3 font-semibold text-foreground hover:border-primary transition">
              Ver llaves
            </Link>
          </div>

          <dl className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-3xl">
            {[
              { k: "Fechas", v: "1 – 7 Jul", Icon: CalendarDays },
              { k: "Sede", v: "Buesaco", Icon: MapPin },
              { k: "Categoría", v: "2014-15", Icon: Trophy },
              { k: "Equipos", v: "16", Icon: Users },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-border bg-surface p-4 hover:border-primary/50 transition">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <s.Icon className="w-3.5 h-3.5" />
                  <dt className="text-[10px] uppercase tracking-widest">{s.k}</dt>
                </div>
                <dd className="mt-1 font-display text-2xl text-primary">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {(enJuego.length > 0 || proximos.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          {enJuego.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <h2 className="font-display text-2xl text-secondary">En juego ahora</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {enJuego.map((p) => <MiniMatch key={p.id} p={p} eqMap={eqMap} live />)}
              </div>
            </div>
          )}
          {proximos.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl">Próximos partidos</h2>
                <Link to="/programacion" className="text-sm text-primary hover:underline">Ver todos →</Link>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                {proximos.map((p) => <MiniMatch key={p.id} p={p} eqMap={eqMap} />)}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { t: "Fase de Grupos", d: "16 equipos en 4 grupos. Los dos mejores avanzan a octavos." },
            { t: "Eliminación Directa", d: "Octavos, cuartos, semifinales y gran final el 7 de julio." },
            { t: "Camino al Nacional", d: "El campeón representa a Nariño en el Zonal Nacional Colombia 2026." },
          ].map((c) => (
            <div key={c.t} className="rounded-2xl border border-border bg-surface p-6 hover:border-primary transition">
              <h3 className="font-display text-2xl text-primary">{c.t}</h3>
              <p className="mt-2 text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}

function MiniMatch({ p, eqMap, live }: { p: Partido; eqMap: Record<string, Equipo>; live?: boolean }) {
  const l = eqMap[p.local]; const v = eqMap[p.visitante];
  return (
    <div className={`rounded-xl border p-4 bg-surface ${live ? "border-secondary/60 shadow-[0_0_20px_-8px_var(--secondary)]" : "border-border"}`}>
      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
        <span>Grupo {p.grupo}</span>
        <span>{new Date(p.fecha + "T12:00:00").toLocaleDateString("es-CO", { day: "numeric", month: "short" })} · {p.hora}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2 min-w-0">
          {l?.escudo && <img src={l.escudo} alt="" className="w-7 h-7 rounded shrink-0" loading="lazy" />}
          <span className="font-medium truncate">{l?.nombre ?? "TBD"}</span>
        </div>
        <div className="font-display text-lg tabular-nums px-2">
          {live ? `${p.golesLocal ?? 0} : ${p.golesVisitante ?? 0}` : "vs"}
        </div>
        <div className="flex-1 flex items-center gap-2 min-w-0 justify-end">
          <span className="font-medium truncate text-right">{v?.nombre ?? "TBD"}</span>
          {v?.escudo && <img src={v.escudo} alt="" className="w-7 h-7 rounded shrink-0" loading="lazy" />}
        </div>
      </div>
    </div>
  );
}
