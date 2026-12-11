# Modelo de datos: HU-06 Detalles y contacto

El detalle no crea una entidad persistida. Es una proyección pública de un anuncio existente más
los nombres de su ubicación; el contexto de búsqueda se transporta en la navegación del frontend.

## Entidades de origen

### Anuncio (`Ad`)

Entidad PostgreSQL existente en `backend/app/ads/models.py`.

| Campo | Uso en detalle |
| --- | --- |
| `id` | Identificador UUID de la ruta y de la respuesta. |
| `title` | Título del anuncio. |
| `description` | Descripción publicada completa. |
| `category` | Una de las categorías del anuncio. |
| `department_id`, `province_id` | Referencias para mostrar los nombres de ubicación. |
| `price` | Importe opcional; si no existe, no se inventa ni se presenta un campo vacío. |
| `contact_name` | Nombre elegido para el contacto del anuncio. |
| `contact_phone` | Teléfono opcional publicado para este anuncio. |
| `contact_email` | Correo opcional publicado para este anuncio. |
| `status` | Debe ser `PUBLIC`; el estado no forma parte de la respuesta. |
| `expires_at` | Si ya venció, el anuncio deja de estar disponible al público. |
| `created_at`, `updated_at` | Marcas temporales que incluye el DTO público vigente. |

Los datos de contacto son la copia guardada en el aviso, no los datos actuales del perfil del
anunciante. La validación del anuncio requiere nombre y al menos uno de teléfono o correo; cada
medio puede ser nulo individualmente. El anuncio también tiene procedencia y propietario, pero
estos no se exponen en el DTO público.

### Ubicación

`Department` y `Province` son catálogos existentes. Se incluyen como objetos resumen `{id, name}`;
no se devuelve el catálogo entero dentro del detalle.

## Proyección pública: `PublicAdDetailResponse`

Incluye:

- `id`, `title`, `description`, `category`
- `price` opcional
- `department: {id, name}` y `province: {id, name}`
- `contact_name`
- `contact_phone` opcional y `contact_email` opcional
- `created_at`, `updated_at`

Los valores nulos de campos opcionales se omiten en la respuesta serializada. El DTO excluye
`source`, `status`, `owner_advertiser_id`, información del perfil, pagos y cualquier otro dato
privado.

## Regla de disponibilidad

Un anuncio es accesible por el detalle público si `status = PUBLIC` y `expires_at` es nulo o
posterior al instante actual de la consulta. Anuncios retirados, borradores y vencidos no se
devuelven. Un UUID válido no disponible y un UUID válido inexistente producen el mismo `404`.
Un identificador que no sea UUID es una entrada inválida y produce `422`.

## Contexto de búsqueda (frontend, no persistido)

Si el detalle se abre desde una tarjeta, el frontend pasa la query string vigente en el estado de
navegación. El botón de retorno vuelve a `/anuncios` con esa query cuando está presente; en visitas
directas vuelve al catálogo sin filtros.
