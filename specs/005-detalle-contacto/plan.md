# Plan de implementación: HU-06 Detalles y contacto de anuncios

**Feature:** `005-detalle-contacto` | **Rama de trabajo:** `actualizacion-mvp` | **Fecha:** 2026-12-11
**Entrada:** [especificación HU-06](spec.md), [constitución](../../.specify/memory/constitution.md),
[MVP vigente](../../docs/mvp/spec.md) y [backlog HU-06.1](../../docs/mvp/referencias/backlog/spec.md#hu-061--contacto-por-whatsapp-teléfono-o-correo).

## Resumen

Documentar el detalle público anónimo de un anuncio y la presentación de los datos de contacto
publicados para ese aviso. El frontend carga un DTO público de FastAPI mediante
`GET /api/v1/ads/{ad_id}`. El backend obtiene únicamente anuncios visibles, y responde con el mismo
estado de no disponibilidad para anuncios privados, borradores y UUID válidos sin registro público.
La respuesta no expone propietario, estado interno ni datos privados del perfil.

La navegación desde resultados conserva filtros y página cuando hay contexto; una visita directa
ofrece volver al catálogo. Los campos de contacto opcionales se omiten si no tienen valor. La lógica
de WhatsApp ya implementada corresponde a la extensión HU-06.1 y se registra como comportamiento
existente, no como requisito de alcance de HU-06.

## Contexto técnico

| Área | Enfoque |
| --- | --- |
| Lenguajes | Python 3.12 o superior y TypeScript con Node.js 22 o superior. |
| Dependencias | FastAPI, Pydantic y SQLAlchemy; React, Vite, React Router y Tailwind CSS. |
| Persistencia | PostgreSQL conserva anuncios y su copia de los datos de contacto publicados. El detalle no agrega tablas. |
| Pruebas | Pytest con PostgreSQL para contrato e integración; Vitest/Testing Library para UI; Playwright para el flujo de visitante, responsive y accesibilidad. |
| Plataforma | Aplicaciones web separadas: API REST `/api/v1` y frontend para navegadores móvil, tableta y escritorio. |
| Rendimiento | No hay SLO específico de detalle definido; la consulta resuelve un anuncio y devuelve un DTO acotado. |
| Restricciones | Público sin autenticación; solo anuncios `PUBLIC` no vencidos. Ocultar contenido antes de completar la carga. Los campos de contacto deben pertenecer al anuncio, no a la información privada actual del perfil. |
| Escala/alcance | Página individual de detalle accesible desde resultados o URL directa; descripción, categoría, ubicación, importe si existe y canales de contacto publicados. Sin mensajería interna ni intermediación. |

## Revisión de la constitución

| Principio | Evaluación |
| --- | --- |
| Calidad y valor | Cumple: escenarios de detalle, retorno, privacidad, contacto opcional y no disponibilidad tienen pruebas automatizadas relevantes. |
| Seguridad y privacidad | Cumple: el repositorio filtra visibilidad en servidor; el DTO público excluye propietario, estado y perfil privado. |
| Arquitectura modular | Cumple: `features/ad-detail` usa el cliente API existente y el backend conserva router/servicio/repositorio/esquemas del dominio de anuncios. |
| Cambios probados | Cumple: pruebas de contrato API, integración de visibilidad, unidad frontend y recorrido E2E. |
| Accesibilidad y responsive | Cumple con la estructura semántica, enlaces operables por teclado y validación en viewports móvil, tableta y escritorio. |
| Límites del producto | Cumple: no se introduce mensajería ni se publica un anuncio al crearlo. La visibilidad se rige por el MVP vigente, incluidos retiro y vencimiento definidos en HU-07. |

**Resultado de gates:** aprobado; no se requieren excepciones de arquitectura o gobernanza.

**Alineación con el MVP vigente:** aunque la especificación histórica excluye vencimiento automático
en sus supuestos, los anuncios vencidos ya son no disponibles para el detalle conforme a la
constitución y HU-07. Un UUID malformado se rechaza como entrada inválida (`422`); el `404` uniforme
aplica a UUID válidos sin anuncio público disponible.

## Estructura del proyecto

```text
specs/005-detalle-contacto/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── public-ad-detail-api.md

backend/app/ads/
├── public_router.py
├── repository.py
├── schemas.py
└── service.py
backend/tests/
├── contract/test_public_ad_detail_api.py
└── integration/test_public_ad_detail_visibility.py
frontend/src/
├── app/AppRouter.tsx
└── features/
    ├── ad-detail/
    │   ├── AdDetailPage.tsx
    │   ├── AdContactPanel.tsx
    │   ├── api.ts
    │   └── types.ts
    └── search/AdCard.tsx
frontend/tests/
├── unit/PublicAdDetail.test.tsx
└── e2e/visitor-flow.spec.ts
```

**Decisión de estructura:** conservar los módulos existentes. El anuncio es la fuente de los datos
de contacto elegidos para publicación; no consultar ni copiar en vivo el perfil privado del
anunciante al abrir el detalle. No se requiere migración ni nuevo almacenamiento.

## Diseño y validación

1. **Detalle disponible:** `GET /api/v1/ads/{ad_id}` valida el UUID, busca un registro mediante la
   consulta pública común y serializa únicamente el DTO público.
2. **Privacidad y no disponibilidad:** borradores, retirados y vencidos no generan contenido
   parcial; los UUID válidos no disponibles y los inexistentes producen la misma respuesta `404`.
3. **Contacto y regreso:** renderizar solo los campos disponibles y conservar el contexto de
   búsqueda que entrega la tarjeta; si se abre directamente, volver a `/anuncios`.
4. **Pruebas:** cubrir contrato y visibilidad en backend, estados y canales opcionales en frontend,
   y el flujo integrado de búsqueda, detalle, contacto y retorno. Los comandos están en
   [quickstart.md](quickstart.md).

## Alcance de HU-06.1

El detalle actual implementa además la regla de WhatsApp descrita por HU-06.1: número compatible
como enlace de WhatsApp, número no compatible como texto y correo mediante `mailto:`. No agregar
llamada `tel:`, postulación ni mensajería interna. El contrato base de HU-06 consiste en presentar
los canales disponibles; las reglas de compatibilidad se mantienen identificadas como extensión.

## Complejidad

Sin desviaciones de la arquitectura existente; no se agregan proyectos, dependencias ni cambios de
esquema.
