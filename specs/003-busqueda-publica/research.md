# Investigación: HU-03 Búsqueda pública

## Decisiones

### Aplicación existente y límites de módulos

- **Decisión:** mantener el flujo en `frontend/src/features/search`, `backend/app/ads` y
  `backend/app/locations`; no crear módulos paralelos.
- **Justificación:** los componentes, routers, servicios y repositorios actuales ya separan
  presentación, contrato HTTP, validación y acceso a datos. El flujo está implementado y tiene
  pruebas unitarias, de integración y E2E.
- **Alternativas consideradas:** crear un buscador genérico o una tabla de búsquedas guardadas.
  No se justifican: los criterios son parámetros de URL y los resultados se derivan del catálogo.

### Almacenamiento y visibilidad

- **Decisión:** PostgreSQL es fuente de verdad para anuncios y ubicaciones. La consulta pública
  solo selecciona anuncios `PUBLIC` no vencidos; no filtra por procedencia, por lo que admite tanto
  datos demo como publicaciones de anunciantes.
- **Justificación:** `AdRepository._public_visibility()` se comparte entre búsqueda y detalle,
  excluyendo también anuncios retirados y vencidos. Esto concuerda con el MVP vigente y evita
  confiar en filtros del cliente.
- **Alternativas consideradas:** filtrar visibilidad en React o mantener una lista pública
  independiente. Ambas duplicarían reglas y permitirían exposición accidental.

### Consulta, filtros y orden

- **Decisión:** endpoint REST `GET /api/v1/ads`, máximo 20 resultados, filtros opcionales por
  departamento, provincia y categoría, orden `created_at DESC, id DESC`.
- **Justificación:** el índice secundario por ID hace determinista la paginación cuando coinciden
  fechas; los filtros se combinan en servidor y el repositorio calcula total y página.
- **Alternativas consideradas:** ordenar solo por fecha, paginación basada en cursor o búsqueda
  geoespacial. No son necesarias para el alcance actual ni están estipuladas.

### Catálogo geográfico

- **Decisión:** consultar departamentos y provincias a través de los endpoints existentes. La lista
  de provincias depende del departamento y la API valida que ambos IDs sean compatibles.
- **Justificación:** `LocationRepository` ordena por nombre y limita las provincias al departamento;
  la interfaz limpia una provincia incompatible cuando cambia el departamento. El selector usa el
  catálogo regional y `principal_city` solo sirve como referencia visual; seleccionar una ciudad
  filtra la provincia completa.
- **Alternativas consideradas:** fijar el catálogo en frontend o permitir provincia independiente.
  Se descartan para evitar catálogos divergentes y filtros geográficos ambiguos.

### Errores y páginas fuera de rango

- **Decisión:** entradas inválidas devuelven HTTP 422; una página mayor al total devuelve HTTP 200,
  la página solicitada, `items: []` y los metadatos del total.
- **Justificación:** la semántica ya está probada en `test_public_ad_search.py`; la especificación
  permite página vacía informativa o redirección.
- **Alternativas consideradas:** corregir silenciosamente la página a la última. No se adopta,
  pues cambiaría la semántica y estado de URL existente. La interfaz podría mejorar el mensaje para
  distinguir este caso de un catálogo global vacío, pero no es requisito del contrato actual.

### Búsqueda por palabras clave

- **Decisión:** documentar `q` como extensión preexistente HU-03.1, no como requisito original de
  HU-03.
- **Justificación:** el backlog separa la búsqueda por palabras; frontend, router, repositorio y
  pruebas ya implementan la capacidad.
- **Alternativas consideradas:** omitirla del contrato actual o incorporarla retroactivamente a
  HU-03. Se describe el contrato real y se delimita explícitamente su origen para evitar ambas
  confusiones. El backend normaliza Unicode y mayúsculas, permite coincidencia de términos en título
  o descripción y escapa comodines como texto literal.

## Verificación de la implementación existente

- Backend: `backend/tests/integration/test_public_ad_search.py`; visibilidad de listado y detalle:
  `backend/tests/integration/test_public_ads.py` y
  `backend/tests/integration/test_public_ad_detail_visibility.py`.
- Frontend: `frontend/tests/unit/PublicSearch.test.tsx`.
- Flujo de visitante: `frontend/tests/e2e/visitor-flow.spec.ts`.

No quedan decisiones técnicas bloqueantes ni marcadores `NEEDS CLARIFICATION`.
