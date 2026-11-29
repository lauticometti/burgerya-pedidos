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
