# Plan de implementación: MVP de AnunciosYa

**Fecha de consolidación**: 2026-12-11 | **Spec**: [spec.md](spec.md)

## Resumen

Consolidar el catálogo público y el ciclo privado del anuncio: acceso, borrador, comprobante,
decisión de revisión, publicación, vencimiento y retiro. La arquitectura y los datos actuales se
reutilizan. El QR ficticio permite verificar la revisión local; el cobro comercial queda pendiente.

## Contexto técnico

| Área | Tecnología y restricciones |
| --- | --- |
| Frontend | React, Vite, TypeScript y Tailwind CSS; Node.js 22 o superior. |
| Backend | Python 3.12 o superior, FastAPI, Pydantic, SQLAlchemy y Alembic; API REST bajo `/api/v1`. |
| Persistencia | PostgreSQL para cuentas, catálogo, avisos, comprobantes y decisiones. |
| Entornos | Desarrollo local descrito en el [README](../../README.md); despliegue descrito en [DEPLOYMENT.md](../../docs/DEPLOYMENT.md). |
| Pruebas | Pytest con PostgreSQL, Vitest y Playwright. Los datos E2E pertenecen a una base `_test`. |
| Límites | Hasta 20 resultados públicos por página, vigencia exacta de 360 horas y flujos orientados a móvil, tableta, escritorio y teclado. |

## Revisión de la constitución

La [constitución](../../.specify/memory/constitution.md) sigue siendo el marco de gobierno.

- **Valor y calidad:** los escenarios y los criterios de éxito están en la [spec](spec.md).
- **Seguridad y privacidad:** catálogo anónimo; las operaciones privadas validan sesión, permiso
  y propiedad. Las mutaciones autenticadas verifican CSRF. Los comprobantes están fuera de
  respuestas públicas y de cachés compartidas.
- **Arquitectura:** los módulos mantienen separadas la presentación, la API y la persistencia.
  El contrato operativo se consulta en [contracts/](contracts/README.md).
- **Pruebas y accesibilidad:** las verificaciones abarcan regresión, permisos, transacciones,
  teclado y tamaños de pantalla. Véanse los pasos reproducibles en [quickstart.md](quickstart.md).
- **Alcance:** revisión limitada a pagos del MVP. Cualquier ampliación, incluida la activación
  comercial, requiere validar su alcance y sus criterios antes de habilitarla.

## Estructura del proyecto

```text
docs/mvp/
├── spec.md
├── plan.md
├── tasks.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
├── checklists/
└── referencias/
```

Las carpetas numeradas de [`specs/`](../../specs/) contienen las especificaciones por
funcionalidad, enlazadas desde la [tabla de trazabilidad](spec.md#trazabilidad).

| Módulo | Responsabilidad |
| --- | --- |
| [`backend/app/auth/`](../../backend/app/auth/) y [`frontend/src/features/auth/`](../../frontend/src/features/auth/) | Identidad, sesiones, Google y acceso privado. |
| [`backend/app/ads/`](../../backend/app/ads/) y [`frontend/src/features/advertiser/`](../../frontend/src/features/advertiser/) | Anuncios propios, precios, vencimiento, comprobantes y gestión. |
| [`frontend/src/features/search/`](../../frontend/src/features/search/) y [`frontend/src/features/ad-detail/`](../../frontend/src/features/ad-detail/) | Filtros, paginación, detalle y contacto público. |
| [`frontend/src/features/payments/`](../../frontend/src/features/payments/) | Bandeja y decisión del revisor. |
| [`backend/app/locations/`](../../backend/app/locations/) y [`backend/seed/`](../../backend/seed/) | Catálogo geográfico y datos demo. |
| [`backend/migrations/`](../../backend/migrations/), [`backend/tests/`](../../backend/tests/) y [`frontend/tests/`](../../frontend/tests/) | Evolución de datos, verificación y regresión. |

## Diseño y secuencia

1. **Fundamentos e identidad.** Mantener catálogos y sesiones existentes; aplicar los permisos por
   operación. Google es opcional y su vinculación no sustituye la identidad de una cuenta por
   coincidencia de correo.
2. **Gestión del contenido.** Guardar en `ADVERTISER/DRAFT`; reutilizar validaciones en creación
   y edición. Comparar la versión al actualizar y comprobar estado y propiedad bajo bloqueo.
   Conservar los contactos copiados y el importe opcional del anuncio.
3. **Catálogo.** Aplicar una regla de disponibilidad común en búsqueda y detalle. Combinar texto
   y filtros y preservar el contexto de búsqueda. Responder de forma uniforme para avisos no
   disponibles.
4. **Comprobante y decisión.** Guardar evidencia validada como JPEG privado. Proteger la versión
   del anuncio en el envío y la decisión. Bloquear primero el anuncio y usar restricciones de
   unicidad para proteger revisiones pendientes y abonos aprobados. Aprobar y publicar en una
   transacción; el rechazo registra su motivo y permite otro intento.
5. **Vigencia y retiro.** Evaluar la disponibilidad con `expires_at` en cada consulta pertinente.
   Vencer es una condición derivada; retirar cambia el estado a `WITHDRAWN`. Editar conserva las
   fechas y el historial. Los datos demo y los registros históricos sin fecha calculable se
   mantienen según sus reglas de visibilidad.
6. **Validación final.** Usar el QR ficticio, dos cuentas distintas y una base de pruebas
   independiente. El piloto comercial queda sujeto a la configuración y las comprobaciones
   indicadas en [tasks.md](tasks.md).

El [modelo de datos](data-model.md) detalla estados, transiciones y migraciones.
[research.md](research.md) explica qué decisiones históricas se sustituyeron. El
[plan inicial](referencias/mvp-inicial/plan.md) y los planes de cada HU quedan como referencia.
