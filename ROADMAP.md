# ROADMAP

## Fase 1 — hecha
Planner rápido, ciclismo/running/trail, CHO, hidratación, timeline, lista, coste, despensa, SEO inicial, tests del motor.

## Fase 2 — hecha en esta entrega
- Senderismo, triatlón y fútbol en motor **y** en la UI de resultado (notas, callouts, CTAs `?sport=`).
- Tasa de sudoración se guarda y entra en el planner (`?sweat=`).
- Planes guardados locales, filtro todos/favoritos, vacío con CTA.
- Pulido móvil (targets 44px, timeline apilada, menú con Mis planes).
- Landings SEO extra (senderismo, triatlón, fútbol, qué llevar 3 h).
- Hosting público en Netlify. Auto-deploy GitHub → Netlify **activo** (app de GitHub + rama `main`).
- Search Console: meta opcional `VITE_GSC_VERIFICATION`; la propiedad la crea el dueño.
- Revisión de seguridad del hosting (14-10-2026): publicada en `main` mediante los commits `43b1c18` y `265071e` de `raycbn/SportFuel`. `netlify.toml` declara nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy y CSP Report-Only; HSTS ya lo sirve el edge de Netlify. También se fija `VITE_SITE_URL=https://fuel.pedalmap.es` en `netlify.toml` para prevalecer sobre valores obsoletos del panel. GitHub Actions #11/#12 terminaron `success`; HTML y JS públicos responden 200 y entregan todos los headers comprobados. El bundle tiene canonical de Fuel y no el host temporal. Smoke Playwright: 0 mensajes CSP y 0 errores de página. CSP sigue Report-Only hasta probar flujos autenticados/proveedores.

## Fase 3
Afiliación real (ofertas `enabled` con URLs verificadas) + catálogo de precios editado.

## Fase 4
Premium + Stripe + historial sync + personalización avanzada. Trial 7 días.

## Fase 5
Garmin / Wahoo / Strava (solo con consentimiento y coste 0 o justificado).

## Fase 6
App nativa. El motor TypeScript debe poder extraerse.

## No entra
Coaching humano, marketplace, diagnóstico, planes de pérdida de peso, IA generativa.
