# Contrato REST y web: HU-02 Creación de anuncios

## API de anuncios propios

Todas las rutas REST tienen prefijo `/api/v1`. Las operaciones privadas requieren una sesión
de anunciante válida; la creación también requiere `X-CSRF-Token` coincidente con la cookie
`anunciosya_csrf`. Las cuentas revisoras no tienen acceso al área de anunciante.

| Método y ruta | Entrada | Resultado |
| --- | --- | --- |
| `POST /advertiser/ads` | JSON: `title`, `description`, `category`, `department_id`, `province_id`, `contact_name`, al menos uno de `contact_phone` y `contact_email` y `price` opcional. Se rechazan campos extra, incluido propietario, procedencia o estado. | `201` con `PrivateAdResponse`: `ADVERTISER/DRAFT`, fechas de publicación, vencimiento y retiro nulas, sin comprobante y sin visibilidad pública. |
| `GET /advertiser/ads` | `page`: entero ≥ 1 (por defecto 1); `page_size`: entero entre 1 y 20 (por defecto 20). | `200` con `items`, `page`, `page_size`, `total_items` y `total_pages`. Solo avisos propios; orden descendente por creación e ID. Sin avisos, `items` está vacío y `total_pages=0`. Una página posterior a la última devuelve `items` vacío y conserva el total real. |
| `GET /advertiser/ads/{ad_id}` | `ad_id` debe ser UUID. | `200` con el detalle propio, o `404` con `error.code=http_error` y «Anuncio no disponible.» para un ID válido ajeno, demo o inexistente. |

La respuesta privada incluye `id`, `source`, `status`, título, descripción, categoría, precio
(cadena decimal o `null`), departamento y provincia (`id`, `name`), contacto, fechas e
indicadores de vigencia y revisión. El listado incluye borradores, avisos publicados,
vencidos y retirados de la cuenta. Para límites y normalización, ver el
[modelo de datos](../data-model.md#anuncio-ads).

**Errores:** `401` sin sesión válida, `403` por permiso insuficiente o por CSRF ausente o
incorrecto al crear, y `422` con `error.code=validation_error` para datos inválidos.
Consultar `error.fields` para el campo del cuerpo o parámetros como `query.page`,
`query.page_size` y `path.ad_id`. Si falla la persistencia, se revierte el guardado y se
devuelve `500` con `error.code=internal_error`.

## Interfaces que consume el formulario

| Método y ruta | Acceso y resultado |
| --- | --- |
| `GET /locations/departments` | Catálogo público con `id`, `code` y `name`. |
| `GET /locations/departments/{department_id}/provinces` | Catálogo público de provincias del departamento, con `department_id` y `principal_city` opcional además de `id`, `code` y `name`. |
| `GET /advertiser/profile/contacts` | Contactos propios con nombre de perfil para preparar el contacto del aviso. |
| `POST /advertiser/profile/contacts` | Alta de un contacto propio con teléfono o correo, protegida con sesión y CSRF. Devuelve el listado actualizado y el `contact_id`. |
| `GET /ads`, `GET /ads/{ad_id}` | Público. El borrador no aparece en la búsqueda; su detalle se trata como no disponible. |

## Interfaz web

- `/anunciante/anuncios/nuevo`: asistente privado con información, ubicación y contacto.
  Solo «Guardar borrador» envía el anuncio. Cuando la API acepta el guardado, navega a
  «Mis anuncios» con una confirmación.
- `/anunciante/anuncios`: listado privado con estados vacío, de carga y de error.
  La API ya admite paginación; el
  [plan documenta la brecha de navegación](../plan.md#brecha-detectada-en-mis-anuncios)
  en la interfaz actual.

**Fuentes:** [API de anuncios privados](../../../backend/app/ads/router.py),
[API de ubicaciones](../../../backend/app/locations/router.py),
[API de perfil](../../../backend/app/auth/profile_router.py) y
[rutas web](../../../frontend/src/app/AppRouter.tsx).
