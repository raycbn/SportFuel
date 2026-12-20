# MONETIZATION

## Ahora (0 €)

Gratis: calculadoras, modo rápido, plan básico, sudor, lista. Sin pagos.

## Premium (provisional, no cobrado)

- 4,99 €/mes  
- 39,99 €/año  
- Trial futuro 7 días  

Contenido previsto: planes ilimitados, historial, personalización avanzada, más deportes, plantillas, competición.

Stripe: **no implementado**. No hay claves ni checkout.

## Afiliación (preparada, no activa)

Modelos `CatalogProduct` y `AffiliateOffer` (Amazon, Decathlon, Myprotein, Bulk, Deporvillage, marca, tienda). `enabled: false`. Cero enlaces falsos y cero claims médicos de producto.

### Activar un enlace de afiliado

1. Cuando el programa (p. ej. en Awin) apruebe la solicitud, copia el enlace real (https) en `url` de la oferta en `src/features/nutrition-engine/data/catalog.ts` y pon `enabled: true`.
2. `AffiliateLinks` (en `PlanResult`) solo pinta ofertas con `enabled: true` y una `url` https válida; si no hay ninguna, no muestra nada.
3. Cada enlace lleva `rel="sponsored"`, un aviso visible de comisión (`affiliate.disclosure`, en los cinco idiomas) y dispara `affiliate_clicked`.

## Métricas

| Embudo | Evento |
| --- | --- |
| Activation | `calculator_completed` / `plan_created` |
| Retention | vuelta al planner (evento local) |
| Conversion | `plan_saved` / `signup_completed` |
| Revenue | `premium_clicked` / `affiliate_clicked` (se dispara al hacer clic en un enlace de afiliado activo; hoy no hay ninguno activo) |

## Coste mensual estimado

**0 €** en MVP si el hosting es Cloudflare Pages, GitHub Pages o Firebase Spark.
