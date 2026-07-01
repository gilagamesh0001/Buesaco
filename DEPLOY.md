# Despliegue en Vercel

Este proyecto está listo para desplegarse en Vercel sin configuración adicional.

## Opción 1 — Desde el dashboard de Vercel (recomendado)

1. Sube el repositorio a GitHub / GitLab / Bitbucket.
2. Entra a https://vercel.com/new e importa el repositorio.
3. Vercel detectará automáticamente:
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`
   - **Output**: `.vercel/output` (generado por Nitro con el preset `vercel` autodetectado)
4. Clic en **Deploy**. Listo.

No hay variables de entorno obligatorias.

## Opción 2 — Desde la CLI

```bash
npm i -g vercel
vercel        # primera vez: enlaza el proyecto
vercel --prod # despliega a producción
```

## Actualizar los datos del torneo

Los datos se leen desde `public/data/*.json`. Para actualizarlos después del sorteo:

1. Edita los archivos JSON en `public/data/` (`equipos.json`, `partidos.json`, `bracket.json`, `estadisticas.json`, `galeria.json`).
2. Haz commit y push → Vercel redespliega automáticamente.

No es necesario tocar código.

## Dominio personalizado

En el dashboard del proyecto en Vercel: **Settings → Domains → Add**.

## Local

```bash
npm install
npm run dev    # http://localhost:8080
npm run build  # build de producción
```
