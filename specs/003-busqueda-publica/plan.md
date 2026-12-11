# Plan de implementación: HU-03 Búsqueda pública de anuncios

**Feature:** `003-busqueda-publica` | **Rama de trabajo:** `actualizacion-mvp` | **Fecha:** 2026-12-11
**Entrada:** [especificación HU-03](spec.md), [constitución](../../.specify/memory/constitution.md),
[MVP vigente](../../docs/mvp/spec.md) y [backlog HU-03.1](../../docs/mvp/referencias/backlog/spec.md#hu-031--búsqueda-por-palabras-clave).

## Resumen

Documentar la búsqueda pública anónima de anuncios, sus filtros combinables de ubicación y
categoría, paginación, estado vacío y controles de visibilidad. El diseño reutiliza la aplicación
React existente y los endpoints REST de FastAPI; PostgreSQL aplica los criterios de búsqueda y
visibilidad antes de devolver resultados. La respuesta pública es un resumen que no expone
descripción ni datos de contacto. Se mantiene el límite de 20 resultados y el orden estable por
fecha descendente.

La especificación HU-03 excluye la búsqueda libre. El parámetro `q` y sus sugerencias ya están
implementados como extensión asociada a HU-03.1; se documentan como comportamiento existente,
sin redefinir el alcance original ni duplicar esa historia.

## Contexto técnico

| Área | Enfoque |
| --- | --- |
| Lenguajes | Python 3.12 o superior y TypeScript con Node.js 22 o superior. |
| Dependencias | FastAPI, Pydantic, SQLAlchemy y Alembic; React, Vite, React Router y Tailwind CSS. |
| Persistencia | PostgreSQL almacena anuncios y el catálogo de departamentos y provincias. La búsqueda no tiene entidad persistida propia. |
| Pruebas | Pytest con PostgreSQL para integración; Vitest/Testing Library para frontend; Playwright para flujos E2E y accesibilidad. |
| Plataforma | Aplicaciones web separadas: frontend responsive y API REST `/api/v1`. |
| Rendimiento | No hay SLO de latencia definido; la API limita cada página a 20 anuncios y calcula el total para los metadatos. |
| Restricciones | Sin autenticación para explorar; excluir borradores, retirados y anuncios vencidos. La provincia debe pertenecer al departamento. Mantener filtros al paginar y reiniciar a página 1 al cambiarlos. |
| Escala/alcance | Catálogo regional peruano (24 departamentos y Callao, con selección de provincias); listado, filtros, paginación y detalle público. |

## Constitución

| Puerta | Evaluación |
| --- | --- |
| Calidad y valor | Cumple: los escenarios de aceptación se verifican con pruebas frontend, API y E2E. |
| Seguridad y privacidad | Cumple: el catálogo es público, pero la visibilidad se filtra en backend/BD; los resúmenes omiten información privada y se valida la entrada. |
| Arquitectura modular y contratos | Cumple: módulos React separados de comunicación API y módulos FastAPI; el contrato público se documenta en `contracts/public-search-api.md`. |
| Cambios probados | Cumple: hay pruebas para filtros, paginación, casos vacíos, validación y visibilidad en PostgreSQL. |
| Accesibilidad y responsive | Cumple: controles etiquetados, navegación por teclado y E2E en escritorio, tableta y móvil. |
| Límites del producto | Cumple con la referencia vigente: la creación de anuncios produce borradores; solo anuncios ya publicados y vigentes son visibles. La asunción histórica de publicación inmediata en HU-03 no prevalece sobre el MVP actual. |

**Resultado de gates:** aprobado; no se identifican excepciones que requieran justificación.

## Estructura del proyecto

```text
specs/003-busqueda-publica/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── public-search-api.md

backend/app/ads/
├── models.py
├── public_router.py
├── repository.py
├── schemas.py
└── service.py
backend/app/locations/
├── router.py
├── repository.py
├── schemas.py
└── service.py
backend/tests/integration/
└── test_public_ad_search.py
frontend/src/features/search/
├── SearchPage.tsx
├── AdFilters.tsx
├── AdResultsList.tsx
├── Pagination.tsx
├── SearchEmptyState.tsx
├── api.ts
└── types.ts
frontend/tests/
├── unit/PublicSearch.test.tsx
└── e2e/visitor-flow.spec.ts
```

**Decisión de estructura:** conservar los límites existentes `backend/app/ads`, `backend/app/locations`
y `frontend/src/features/search`. No introducir un servicio, almacenamiento ni modelo adicional para
la consulta; filtros y página viven en los parámetros URL y los resultados son una proyección de
anuncios y ubicaciones.

## Diseño y verificación

- La API valida filtros y paginación; el servicio comprueba existencia y compatibilidad geográfica.
- El repositorio aplica una única regla de visibilidad a listado y detalle, combina filtros,
  ordena de forma determinista y devuelve total más segmento solicitado.
- La interfaz serializa el estado vigente en la URL, conserva filtros al paginar, presenta carga,
  error y estado vacío, y permite volver al detalle y regresar a la búsqueda.
- Verificar contrato y resultados con Pytest; estados y URL con Vitest; flujo integral, responsive y
  accesibilidad con Playwright. Los comandos y expectativas se detallan en [quickstart.md](quickstart.md).

## Complejidad

Sin desviaciones respecto de la arquitectura existente; no se agregan proyectos, dependencias ni
persistencia.
