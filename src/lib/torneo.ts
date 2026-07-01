export type Equipo = { id: string; nombre: string; ciudad: string; escudo: string };

export type Partido = {
  id: string;
  fase: string;
  grupo?: string;
  fecha: string;
  hora: string;
  local: string;
  visitante: string;
  golesLocal: number | null;
  golesVisitante: number | null;
  estado: "pendiente" | "en_juego" | "finalizado";
};

export type BracketMatch = {
  id: string;
  fecha: string;
  hora: string;
  local?: string;
  visitante?: string;
  fuente?: [string, string];
  golesLocal: number | null;
  golesVisitante: number | null;
  estado: "pendiente" | "en_juego" | "finalizado";
};

export type Bracket = {
  octavos: BracketMatch[];
  cuartos: BracketMatch[];
  semifinales: BracketMatch[];
  final: BracketMatch;
};

export async function loadJSON<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed ${path}`);
  return res.json();
}

export function ganador(m: BracketMatch): string | undefined {
  if (m.estado !== "finalizado" || m.golesLocal == null || m.golesVisitante == null) return undefined;
  if (m.golesLocal > m.golesVisitante) return m.local;
  if (m.golesVisitante > m.golesLocal) return m.visitante;
  return undefined;
}

export function resolverBracket(b: Bracket): Bracket {
  const map: Record<string, BracketMatch> = {};
  b.octavos.forEach((m) => (map[m.id] = m));
  const fill = (m: BracketMatch): BracketMatch => {
    if (m.fuente) {
      const [a, c] = m.fuente;
      m.local = ganador(map[a]);
      m.visitante = ganador(map[c]);
    }
    map[m.id] = m;
    return m;
  };
  b.cuartos.forEach(fill);
  b.semifinales.forEach(fill);
  fill(b.final);
  return b;
}

export type StandingRow = {
  equipo: string;
  PJ: number; PG: number; PE: number; PP: number;
  GF: number; GC: number; DG: number; PTS: number;
};

export function calcularTabla(equipos: string[], partidos: Partido[]): StandingRow[] {
  const rows: Record<string, StandingRow> = {};
  equipos.forEach((e) => (rows[e] = { equipo: e, PJ: 0, PG: 0, PE: 0, PP: 0, GF: 0, GC: 0, DG: 0, PTS: 0 }));
  partidos.forEach((p) => {
    if (p.estado !== "finalizado" || p.golesLocal == null || p.golesVisitante == null) return;
    const l = rows[p.local], v = rows[p.visitante];
    if (!l || !v) return;
    l.PJ++; v.PJ++;
    l.GF += p.golesLocal; l.GC += p.golesVisitante;
    v.GF += p.golesVisitante; v.GC += p.golesLocal;
    if (p.golesLocal > p.golesVisitante) { l.PG++; l.PTS += 3; v.PP++; }
    else if (p.golesLocal < p.golesVisitante) { v.PG++; v.PTS += 3; l.PP++; }
    else { l.PE++; v.PE++; l.PTS++; v.PTS++; }
  });
  return Object.values(rows).map((r) => ({ ...r, DG: r.GF - r.GC }))
    .sort((a, b) => b.PTS - a.PTS || b.DG - a.DG || b.GF - a.GF);
}
