# Contrato REST y web: HU-01 Roles y autenticación

## API REST

Todas las rutas tienen prefijo `/api/v1`. Registro y login aceptan un JSON con `email`
y `password`. Las respuestas exitosas de registro, login y `me` devuelven
`id`, `email` y `can_review_payments`. El registro público no concede el permiso de revisión.
El cuerpo de la respuesta nunca incluye contraseñas, hashes ni tokens de sesión.

| Método y ruta | Acceso | Éxito | Errores relevantes |
| --- | --- | --- | --- |
| `POST /auth/register` | Público | `201`: cuenta creada, sin emitir cookies de sesión. | `422` para datos inválidos, incompletos o con campos extra; `409` para correo ya registrado. |
| `POST /auth/login` | Público | `200`: identidad y cookies de sesión y CSRF. | `422` para cuerpo inválido; `401` con el mismo mensaje para cuenta ausente o contraseña incorrecta. |
| `GET /auth/me` | Sesión válida | `200`: identidad vigente. | `401` si la sesión falta, no existe, está vencida o fue revocada. |
| `POST /auth/logout` | Sesión válida y CSRF | `204` sin cuerpo: revoca la sesión activa y borra ambas cookies. | `401` sin sesión válida; `403` si falta el token CSRF o no coincide. |
| `GET /ads`, `GET /ads/{ad_id}` | Público | `200`: anuncios públicos elegibles o detalle público. | El detalle devuelve el mismo `404` para un ID válido inexistente o un anuncio no disponible públicamente. |

Los errores usan `error.code` y `error.message`; un error de validación incluye
`error.fields`. El cliente envía credenciales al backend; la cookie de sesión es
`anunciosya_session` (`HttpOnly`). La cookie `anunciosya_csrf` se refleja en el encabezado
`X-CSRF-Token` para las operaciones que lo requieren. Ambas cookies usan `SameSite=Lax`,
`Path=/` y `Secure` según la configuración del entorno.

## Navegación web

| Ruta | Comportamiento |
| --- | --- |
| `/registro` | Formulario público; al registrar con éxito confirma el alta y lleva a `/iniciar-sesion`. |
| `/iniciar-sesion` | Formulario público; tras autenticar dirige al área que corresponde a la sesión. Un anunciante ya autenticado no necesita volver a iniciar sesión. |
| `/anunciante/panel` | Panel privado de anunciante. Sin sesión, ofrece el login; los permisos se verifican también en el servidor. |
| `/cerrar-sesion` | Invoca el cierre. El comportamiento objetivo es confirmar el resultado antes de volver al catálogo; la [brecha actual está documentada en el plan](../plan.md#brecha-detectada-en-el-cierre-de-sesión). |
| `/anuncios`, `/anuncios/{id}` | Listado y detalle sin cuenta. El detalle privado, vencido, retirado o inexistente se muestra como no disponible. |

**Fuentes:** [API de autenticación](../../../backend/app/auth/router.py),
[dependencias de sesión y permisos](../../../backend/app/auth/dependencies.py),
[errores de API](../../../backend/app/core/errors.py) y
[rutas web](../../../frontend/src/app/AppRouter.tsx).
