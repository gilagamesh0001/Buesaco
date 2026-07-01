import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/equipos", label: "Equipos" },
  { to: "/grupos", label: "Grupos" },
  { to: "/programacion", label: "Programación" },
  { to: "/bracket", label: "Llaves" },
  { to: "/estadisticas", label: "Estadísticas" },
  { to: "/galeria", label: "Galería" },
] as const;

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Close menu on route change + scroll top
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  // Lock scroll when menu open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm font-semibold">
        Ir al contenido
      </a>
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Inicio">
            <div className="w-9 h-9 rounded-lg grid place-items-center font-display text-xl bg-primary text-primary-foreground">B</div>
            <div className="leading-tight">
              <div className="font-display text-lg tracking-wider">BUESACO 2026</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Zonal Baby Fútbol</div>
            </div>
          </Link>
          <nav className="hidden lg:flex items-center gap-1 text-sm" aria-label="Principal">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                preload="intent"
                className="px-3 py-2 rounded-md font-medium text-muted-foreground hover:text-primary hover:bg-surface transition"
                activeProps={{ className: "px-3 py-2 rounded-md font-semibold text-primary-foreground bg-primary" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-border bg-surface text-foreground hover:border-primary transition"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {open && (
          <div className="lg:hidden border-t border-border bg-background animate-in fade-in slide-in-from-top-2 duration-200">
            <nav className="mx-auto max-w-7xl px-4 py-3 grid gap-1" aria-label="Móvil">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="px-4 py-3 rounded-md font-medium text-muted-foreground hover:text-primary hover:bg-surface transition"
                  activeProps={{ className: "px-4 py-3 rounded-md font-semibold text-primary-foreground bg-primary" }}
                  activeOptions={{ exact: l.to === "/" }}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="border-t border-border bg-surface mt-12">
        <div className="mx-auto max-w-7xl px-4 py-8 grid md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="font-display text-xl text-primary">BUESACO 2026</div>
            <p className="text-muted-foreground mt-2">2do Zonal Baby Fútbol — Categoría 2014-2015 Masculino. Corazón de Nariño.</p>
          </div>
          <div>
            <div className="font-semibold mb-2">Información</div>
            <p className="text-muted-foreground">WhatsApp: <a href="https://wa.me/573183773718" className="text-primary hover:underline">318-377 3718</a></p>
            <p className="text-muted-foreground">Sede: Buesaco, Nariño</p>
          </div>
          <div>
            <div className="font-semibold mb-2">Organiza</div>
            <p className="text-muted-foreground">Alcaldía de Buesaco · Coordinación de Deportes · Festival de Festivales</p>
          </div>
        </div>
        <div className="text-center text-xs text-muted-foreground pb-4">© 2026 Zonal Baby Fútbol Buesaco</div>
      </footer>
    </div>
  );
}
