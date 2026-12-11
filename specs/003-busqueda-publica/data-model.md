# Modelo de datos: HU-03 Búsqueda pública

La búsqueda no crea una entidad persistida. Las opciones de filtro y la página se mantienen en la
URL; cada respuesta es una proyección paginada del catálogo actual.

## Entidades de origen

### Anuncio (`Ad`)

Entidad PostgreSQL existente, definida en `backend/app/ads/models.py`.

| Campo/atributo | Uso en búsqueda pública |
| --- | --- |
| `id` | Identificador único; desempate determinista del orden. |
| `source` | `DEMO` o `ADVERTISER`; ambos orígenes pueden ser públicos. |
| `status` | Solo `PUBLIC` puede aparecer. `DRAFT` y `WITHDRAWN` se excluyen. |
| `title` | Se devuelve en el resumen; también participa en la extensión `q`. |
| `description` | No se incluye en el resumen; solo participa en `q` y detalle público. |
| `category` | Enum de siete categorías; filtro opcional. |
| `department_id`, `province_id` | Relaciones usadas por filtros y proyección de nombres. |
| `price` | Importe opcional presentado en resultados. |
| `created_at` | Orden descendente principal y fecha del resumen. |
| `expires_at` | Un anuncio con fecha vencida deja de ser visible, aunque conserve estado `PUBLIC`. |

Regla de visibilidad: `status = PUBLIC AND (expires_at IS NULL OR expires_at > statement_timestamp())`.
La misma regla se aplica al listado y al detalle público.

### Departamento (`Department`)

Catálogo existente en `backend/app/locations/models.py`; contiene `id`, `code` y `name`. Se usa
como filtro opcional y como nombre legible en el resumen. El catálogo del producto contempla 24
departamentos y Callao.

### Provincia (`Province`)

Catálogo subordinado a un departamento; contiene `id`, `department_id`, `code`, `name` y
`principal_city` opcional. El filtro requiere departamento y la combinación debe ser compatible.
La ciudad principal es solo una ayuda de presentación; el filtro abarca la provincia completa.

## Modelos de consulta (no persistidos)

### Filtro de búsqueda

En frontend (`SearchFilters`): `department_id`, `province_id`, `category` y el parámetro de
extensión `q`. Todos son opcionales. Cambiar o limpiar filtros reinicia `page` a 1; una provincia
sin departamento o de otro departamento se rechaza en el backend.

### Resumen público (`PublicAdSummaryResponse`)

Proyección devuelta al visitante:

- `id`, `title`, `category`, `price`, `created_at`
- `department: { id, name }`
- `province: { id, name }`

No incluye `description`, datos de contacto, propietario ni datos de pago.

### Página pública (`PublicAdListResponse`)

`items` es una lista de resúmenes; `page` es la página solicitada, `page_size` está entre 1 y 20,
`total_items` es el número total tras filtros y `total_pages` es el total de páginas
(cero si no hay resultados). La página fuera de rango es válida y devuelve `items` vacío.

## Relaciones y cardinalidad

- Un anuncio referencia un departamento y una provincia.
- Cada provincia pertenece a un único departamento; una restricción de base de datos protege la
  compatibilidad de la relación.
- Un anuncio tiene una categoría.
- La página de resultados contiene cero o más proyecciones de anuncios, con máximo 20 por página.
