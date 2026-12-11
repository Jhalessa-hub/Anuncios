# Modelo de datos: HU-01 Roles y autenticación

## Anunciante (`advertisers`)

| Campo | Regla |
| --- | --- |
| `id` | UUID, clave primaria y referencia de propiedad. |
| `email` | Correo válido, normalizado a minúsculas y único; hasta 320 caracteres en almacenamiento. |
| `password_hash` | Hash no reversible. Obligatorio al registrar por correo y contraseña; puede faltar en una cuenta creada exclusivamente con Google. |
| `google_subject` | Identidad opcional existente, única. Una cuenta debe tener al menos un método de acceso. |
| `created_at`, `updated_at` | Fechas persistidas con zona horaria. |

El registro no crea una sesión y el cliente no elige sus permisos. Un visitante anónimo
no ocupa una fila de `advertisers`. Los campos del perfil y el permiso operativo de revisión
se administran en sus funcionalidades, sin agregar a HU-01 un rol de base de datos.

## Sesión (`sessions`)

| Campo | Regla |
| --- | --- |
| `id` | UUID, clave primaria. |
| `advertiser_id` | Referencia obligatoria a `advertisers.id`; una cuenta puede tener varias sesiones. |
| `token_hash` | Único. Se deriva del token aleatorio; la base no guarda el token entregado como cookie. |
| `created_at`, `expires_at` | Inicio y fin con zona horaria. Duración de configuración: 168 horas por defecto. |
| `revoked_at` | Vacío mientras no se revoque; el cierre registra la revocación. |

**Transiciones:** iniciar sesión con credenciales válidas crea una sesión. Una sesión se acepta
mientras esté vigente, no esté revocada y su cuenta exista. Al cerrar sesión se revoca la
sesión activa y se limpian las cookies. La expiración no crea otra sesión automáticamente.

## Anuncios (relación de solo lectura para HU-01)

Los anuncios de anunciante pertenecen a la cuenta referenciada por `owner_advertiser_id`.
Las operaciones privadas requieren propietario autenticado y permiso aplicable. La consulta
pública usa la disponibilidad del catálogo, independientemente de que la persona tenga sesión.
Los borradores se mantienen privados, incluidos los que se acaban de guardar.

**Persistencia existente:** [modelos de cuenta y sesión](../../backend/app/auth/models.py),
[migración inicial](../../backend/migrations/versions/0001_foundation.py) y
[migración de Google](../../backend/migrations/versions/0014_google_sign_in.py).
HU-01 no requiere cambios de esquema para documentar el flujo existente.
