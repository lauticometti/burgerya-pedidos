# Punto de retorno antes del rediseño (29/11/2026)

Producción estable (promo Domingo Crazy, diseño anterior):

- Commit en `main`: `7a8efe9c7c55b1fdea1a5bcd17807f4009662119`
  ("Domingo Crazy: el botón agrega la cheese doble directo al carrito").
  `main` avanzó por fast-forward: no hay un commit de merge aparte.
- Deployment de GitHub (entorno Production): `8150620475`

## Si el rediseño falla

1. Rápido, sin build: Vercel → Deployments → deployment de producción del
   commit `7a8efe9` → "Instant Rollback" / "Promote to Production".
2. Después, dejar `main` igual que la web (revert del merge del rediseño).
   Mientras el rollback esté activo, Vercel puede no publicar solo los pushes
   nuevos a producción.

## Producción antes de la auditoría de diciembre (02/12/2026)

Punto de retorno si algo de `auditoria-dic` sale mal después de publicarse:

- Commit: `2d8f31e` (main, "WhatsApp: saca la leyenda (DOMINGO CRAZY) de la comanda").
- Deployment de producción de Vercel: id `8152966662`, creado el 29/11/2026 23:11 UTC.
- URL del deployment: https://burgerya-pedidos-kag06qivt-lauticomettis-projects.vercel.app
- Para volver: en Vercel, ese deployment > "Promote to Production" (o `git revert -m 1` del merge).

## Producción antes de publicar `auditoria-dic` (03/12/2026)

Ojo: la sección anterior (`2d8f31e` / `8152966662`) quedó vieja. Antes del merge,
`main` ya tenía los cupones BURGER10 (`3a9a623`) y DICIEMBRE10 (`73257a3`) en
producción. Volver a `8152966662` **saca el cupón DICIEMBRE10**.

Punto de retorno vigente:

- Commit: `73257a3` ("Cupón DICIEMBRE10: 10% off en burgers hasta el jueves 10/12 inclusive").
- Deployment de producción: id `8245782765`, creado el 03/12/2026 03:38 UTC.
- URL del deployment: https://burgerya-pedidos-g2qfidxoq-lauticomettis-projects.vercel.app
- Merge publicado: `a404c27` (merge commit de `auditoria-dic`, padres `73257a3` y `229f09e`),
  deployment de producción `8249770247`, estado `success`.
- Para volver: en Vercel, deployment `8245782765` > "Promote to Production".
  Después, `git revert -m 1 a404c27` en `main` para que el código coincida con la web.

## 03/12/2026 · publicación de bebidas-proximamente

Punto de retorno vigente:

- Commit en `main` antes de publicar: `cd16c85`.
- Deployment de producción: id `8249782352`.
- Merge publicado: `8d0bb66` (merge commit de `bebidas-proximamente` hasta `3935409`).
- Para volver: en Vercel, deployment `8249782352` > "Promote to Production".
  Después, `git revert -m 1 8d0bb66` en `main` para que el código coincida con la web.
- Ojo: volver reactiva CHEESE10LUCAS y reabre `/dbadmin`.

## 03/12/2026 · publicación de bebidas-ajustes

Punto de retorno vigente:

- Commit en `main` antes de publicar: `0ff051e`.
- Deployment de producción anterior: id `8270561302`.
- Merge publicado: `518e63e` (merge commit de `bebidas-ajustes` hasta `e6bdb34`).
- Para volver: en Vercel, deployment `8270561302` > "Promote to Production".
  Después, `git revert -m 1 518e63e` en `main` para que el código coincida con la web.
- Ojo: volver trae de nuevo la pantalla en blanco cuando el navegador bloquea el almacenamiento.

## Producción antes de publicar `cheese-cuadruple` (04/12/2026)

- Commit: `fcc482b` (main, "Rollback: punto de retorno antes de publicar bebidas-ajustes").
- Deployment de producción: id `8270768355`, creado el 03/12/2026 22:25 UTC.
- URL del deployment: https://burgerya-pedidos-piw7ccdmg-lauticomettis-projects.vercel.app
- Merge publicado: `f0c2d2c` (padres `fcc482b` y `0090365`), deployment `8291093910`, estado `success`.
- Para volver: en Vercel, deployment `8270768355` > "Promote to Production".
  Después, `git revert -m 1 f0c2d2c` en `main` para que el código coincida con la web.

## Producción antes de publicar `promo-triple-entretiempo` (06/12/2026)

- Commit en `main` antes de publicar: `55f4e7b`.
- Deployment de producción anterior: id `8301922080` (05/12/2026 01:38 UTC).
- Merge publicado: `167a6e9` (padres `55f4e7b` y `0cdc430`), deployment `8334342005`, estado `success`.
- Para volver: en Vercel, deployment `8301922080` > "Promote to Production".
  Después, `git revert -m 1 167a6e9` en `main` para que el código coincida con la web.
- La promo se apaga sola el 06/12 a las 23:00; no hace falta volver atrás por eso.

## Producción antes de publicar `promo-triple-sin-foto` (06/12/2026)

- Commit en `main` antes de publicar: `c8257a0`.
- Deployment de producción anterior: id `8334383704`.
- Merge publicado: `8f3107c` (bloque de la cheese triple solo en texto, sin imagen).
- Para volver: en Vercel, deployment `8334383704` > "Promote to Production".
  Después, `git revert -m 1 8f3107c` en `main` para que el código coincida con la web.

## Producción antes de publicar `promo-triple-visual` + línea de apertura (06/12/2026)

- Commit en `main` antes de publicar: `b67fefd`.
- Deployment de producción anterior: id `8335302578`.
- Publicado: merge `a259e48` (bloque invertido de la cheese triple, solo visual) y `99596b0` (la línea "pedí desde las 19:30" solo se ve hasta las 20:00).
- Para volver: en Vercel, deployment `8335302578` > "Promote to Production".
  Después, `git revert 99596b0` y `git revert -m 1 a259e48` en `main` para que el código coincida con la web.

## Producción antes de publicar `combos-bebida` (10/12/2026)

- Commit en `main` antes de publicar: `c750bd0`.
- Deployment de producción anterior: id `8428634904`.
- Publicado: merge de `combos-bebida` hasta `60dfc4a` (sección "combos." en el inicio, doble + papas + bebida).
- Para volver: en Vercel, deployment `8428634904` > "Promote to Production".
  Después, `git revert -m 1 <merge de combos-bebida>` en `main` para que el código coincida con la web.
