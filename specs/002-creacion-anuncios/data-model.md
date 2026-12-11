# Modelo de datos: HU-02 Creación de anuncios

## Anuncio (`ads`)

| Campo | Regla |
| --- | --- |
| `id` | UUID, clave primaria. |
| `source`, `owner_advertiser_id` | La creación privada asigna `ADVERTISER` y el UUID del anunciante autenticado. Es una referencia obligatoria para esa procedencia. Un `DEMO` no tiene propietario y no aparece en las consultas privadas. |
| `status` | `DRAFT`, `PUBLIC` o `WITHDRAWN`. El servicio fija `DRAFT` para toda creación privada. El vencimiento se calcula por separado con `expires_at`. |
| `title`, `description` | Título de 5 a 120 caracteres y descripción de 20 a 5.000, después de recortar espacios. Ambos son obligatorios. |
| `category` | Una categoría obligatoria: `LABORAL` (Empleo), `INMUEBLES`, `VEHICULOS`, `COMERCIAL` (Artículos), `SERVICIOS`, `NEGOCIOS` u `OTROS`. |
| `price` | Opcional, `NUMERIC(10,2)`, entre S/ 0,00 y S/ 99 999 999,99, con hasta dos decimales. No es el importe por publicar. |
| `department_id`, `province_id` | UUID obligatorios. La provincia debe existir y pertenecer al departamento seleccionado. La referencia compuesta protege esa relación en PostgreSQL. |
| `contact_name` | Nombre obligatorio, de 1 a 120 caracteres tras recortar espacios. |
| `contact_phone`, `contact_email` | Al menos uno válido. El teléfono admite espacios, paréntesis, guiones y prefijo `+`; se normaliza a 7–20 dígitos, conservando el `+` inicial si existe. El correo debe tener formato válido y se almacena en minúsculas. Los valores vacíos se normalizan a `null`. |
| `created_at`, `updated_at` | Fecha y hora con zona horaria, obligatorias. |
| `published_at`, `expires_at`, `withdrawn_at` | Nulos al crear. Las funcionalidades de publicación, vencimiento y retiro administran estos campos. |

El servidor reconstruye propietario, procedencia y estado a partir de la operación y su
sesión. Los campos de visibilidad y de propietario no forman parte de los datos de entrada.

## Relaciones

- **Anunciante (`advertisers`):** una cuenta puede tener varios anuncios. El listado y el
  detalle privados filtran por propietario y procedencia `ADVERTISER`.
- **Ubicación (`departments`, `provinces`):** cada provincia pertenece a un departamento.
  Los catálogos se consultan en cascada; la API verifica la combinación al guardar.
- **Contacto guardado (`advertiser_contacts`):** una cuenta puede tener varios contactos.
  Si solo hay uno, se preselecciona; con varios se elige uno. El formulario envía los datos
  elegidos, no un ID de contacto. Copia los medios y usa el nombre de perfil o «Contacto del
  anuncio». Cambiar la lista de contactos no modifica avisos guardados.

## Transiciones y lectura

| Operación | Resultado |
| --- | --- |
| «Continuar», «Atrás» o salir sin guardar | Ninguna fila nueva de anuncio. Guardar un contacto en el formulario es una acción independiente de perfil. |
| Guardado válido | Se crea un `ADVERTISER/DRAFT` visible solo en el espacio privado del dueño. |
| Datos inválidos o fallo de persistencia | No se crea el anuncio. Se señalan errores de campo o se informa el fallo sin confirmar el guardado. |
| Publicación posterior | En el flujo vigente [HU-11](../010-validacion-pagos/spec.md) aprueba el comprobante y publica el anuncio en una transacción; HU-02 no realiza esa transición. |

**Fuentes:** [modelo PostgreSQL](../../backend/app/ads/models.py),
[esquema REST](../../backend/app/ads/schemas.py),
[migración base](../../backend/migrations/versions/0002_ads.py) y
[migración de importe](../../backend/migrations/versions/0020_ad_price.py).
