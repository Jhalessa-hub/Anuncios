# Contrato API: detalle público de anuncio

Prefijo de API: `/api/v1`. El endpoint de detalle es público y no requiere autenticación.

## `GET /ads/{ad_id}`

Devuelve el detalle de un anuncio que actualmente sea visible al público.

### Parámetro de ruta

| Parámetro | Tipo | Regla |
| --- | --- | --- |
| `ad_id` | UUID | Identificador válido de un anuncio. |

### Respuesta `200`

```json
{
  "id": "uuid",
  "title": "Título del anuncio",
  "description": "Descripción publicada completa.",
  "category": "LABORAL",
  "price": "125.00",
  "department": { "id": "uuid", "name": "Departamento" },
  "province": { "id": "uuid", "name": "Provincia" },
  "contact_name": "Nombre publicado",
  "contact_phone": "999 123 456",
  "contact_email": "contacto@example.test",
  "created_at": "2026-11-17T12:00:00Z",
  "updated_at": "2026-11-17T12:00:00Z"
}
```

`price`, `contact_phone` y `contact_email` son opcionales y se omiten cuando son `null`. El
anunciante proporciona el nombre y los medios del anuncio; el backend no reemplaza valores ausentes
con datos del perfil.

El contrato no devuelve procedencia, propietario, estado, datos de cuenta, pagos ni otros campos
privados. La interfaz debe representar únicamente los canales disponibles. La acción WhatsApp
para ciertos números es extensión HU-06.1 implementada actualmente; no forma parte de este contrato
base. El correo disponible puede presentarse como enlace de correo.

### Errores

- `404 Not Found`: UUID válido inexistente o anuncio no visible (borrador, privado, retirado o
  vencido). El cuerpo indica genéricamente **Anuncio no disponible** y no revela cuál condición
  aplica.
- `422 Unprocessable Entity`: el parámetro no tiene formato UUID válido.
- Otros fallos de servicio se comunican de forma genérica; el frontend no debe mostrar contenido
  parcial ni datos privados.

## Navegación del cliente

- Desde resultados, la ruta `/anuncios/{id}` recibe la query de búsqueda como estado de navegación.
- El enlace de regreso conserva filtros y página cuando ese estado existe.
- Una visita directa ofrece regresar a `/anuncios`.
- `404` presenta el mismo estado visual de no disponibilidad y un enlace de retorno.
