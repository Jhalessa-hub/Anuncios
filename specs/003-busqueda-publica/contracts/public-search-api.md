# Contrato API: búsqueda pública

Prefijo API: `/api/v1`. Todos los endpoints de este documento son públicos y no requieren sesión.
La forma exacta serializada se valida mediante los esquemas Pydantic de la API.

## `GET /ads`

Devuelve anuncios públicos paginados. Los criterios se aplican conjuntamente.

### Query parameters

| Parámetro | Tipo | Reglas |
| --- | --- | --- |
| `department_id` | UUID opcional | Debe identificar un departamento existente. |
| `province_id` | UUID opcional | Requiere `department_id` y debe pertenecerle. |
| `category` | enum opcional | `LABORAL`, `COMERCIAL`, `SERVICIOS`, `INMUEBLES`, `VEHICULOS`, `NEGOCIOS` o `OTROS`. |
| `page` | entero | Predeterminado 1; mínimo 1. |
| `page_size` | entero | Predeterminado 20; entre 1 y 20. |
| `q` | texto opcional | Extensión HU-03.1 existente; máximo 120 caracteres, sin carácter NUL. |

`q` busca términos en título o descripción, sin distinguir mayúsculas ni acentos normalizables.
Los términos se combinan y los caracteres `%` y `_` se tratan literalmente.

### Respuesta `200`

```json
{
  "items": [
    {
      "id": "uuid",
      "title": "Título del anuncio",
      "category": "LABORAL",
      "price": "125.00",
      "department": { "id": "uuid", "name": "Departamento" },
      "province": { "id": "uuid", "name": "Provincia" },
      "created_at": "2026-11-17T12:00:00Z"
    }
  ],
  "page": 1,
  "page_size": 20,
  "total_items": 1,
  "total_pages": 1
}
```

`price` puede ser `null`. Una página fuera de rango devuelve `200`, `items: []` y el total real.
El orden es `created_at DESC, id DESC`. Solo se incluyen anuncios `PUBLIC` y no vencidos,
incluyendo procedencia demo y anunciante. Los resúmenes no exponen descripción, contacto,
propietario ni información de pagos.

### Errores

- `422 Unprocessable Entity`: UUID, categoría, paginación, `q` o filtros geográficos inválidos.
- El error de compatibilidad de provincia señala `department_id`/`province_id` en el cuerpo
  estándar `{"error":{"code":"validation_error","message":"...","fields":{...}}}`.

## `GET /locations/departments`

Devuelve departamentos ordenados por nombre. Cada elemento contiene `id`, `code` y `name`.

## `GET /locations/departments/{department_id}/provinces`

Devuelve provincias del departamento indicado, ordenadas por nombre. Cada elemento contiene `id`,
`department_id`, `code`, `name` y `principal_city` (posiblemente `null`). Una ciudad principal
alternativa es orientativa; seleccionar la provincia filtra toda su extensión.

## `GET /ads/{ad_id}` (detalle público relacionado)

El detalle tiene un contrato distinto al resumen del listado y puede contener descripción y datos
de contacto para facilitar la consulta del anuncio. Solo se resuelven anuncios visibles según la
misma regla pública. Un anuncio no visible y un identificador inexistente producen `404`, sin
revelar si existe un borrador.
