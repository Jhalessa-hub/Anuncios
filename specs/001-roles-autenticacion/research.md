# Investigación: HU-01 Roles y autenticación

## Identidad y permisos

- **Decisión:** Reutilizar la identidad de anunciante para el área privada y permitir la navegación
  pública sin cuenta. El servidor comprueba sesión, permiso y titularidad según la operación.
- **Motivo:** Una guarda de navegación mejora la experiencia, pero solo la comprobación en el
  servidor protege los datos privados. Una visita anónima no necesita una entidad persistida ni
  un rol de base de datos.
- **Alternativas consideradas:** Exigir registro para explorar o confiar solo en las guardas del
  navegador. Ambas chocan con los permisos definidos en la especificación y la constitución.

## Registro y contraseña

- **Decisión:** Reutilizar Pydantic para validar el correo y limitar la contraseña a 8–128
  caracteres, con al menos una letra y un dígito decimal. Normalizar el correo y mantener su
  restricción única en PostgreSQL. Usar el hash Argon2 de la configuración de `pwdlib`.
- **Motivo:** La validación en el servidor y la unicidad en la base impiden cuentas duplicadas
  incluso ante registros concurrentes. El registro y el inicio de sesión siguen siendo pasos
  separados. El login devuelve un rechazo uniforme para cuenta ausente o clave incorrecta.
- **Alternativas consideradas:** Validar solo en el cliente, guardar contraseñas reversibles o
  iniciar sesión automáticamente tras el registro. Se descartan por seguridad o porque cambian
  el flujo aceptado.

## Ciclo de sesión

- **Decisión:** Mantener la sesión opaca: cookie `HttpOnly`, hash del token en PostgreSQL,
  expiración configurable y revocación en el servidor. Reutilizar la verificación CSRF en
  operaciones autenticadas de escritura y usar `Secure` en HTTPS.
- **Motivo:** Permite invalidar el acceso en el cierre de sesión y evita entregar al navegador la
  representación persistida de la credencial.
- **Alternativas consideradas:** Token de larga duración alojado en el almacenamiento del
  navegador o cierre que solo borra el estado de la interfaz. Ninguna alternativa ofrece la
  misma revocación con el diseño actual.

## Visibilidad pública y alcance

- **Decisión:** Probar el catálogo con anuncios demo y publicaciones vigentes de cuenta ya
  existentes o preparadas en la base de pruebas. Aplicar
  [la constitución](../../.specify/memory/constitution.md) y
  [la especificación vigente del MVP](../../docs/mvp/spec.md): guardar un anuncio nuevo lo deja
  en borrador. La publicación corresponde a HU-11.
- **Motivo:** Resuelve la mención histórica de publicación inmediata de HU-01 sin cambiar el
  objetivo de descubrir anuncios públicos sin iniciar sesión.
- **Alternativas consideradas:** Publicar automáticamente para probar SC-005. Esto vulneraría
  el alcance del MVP; SC-005 se verifica tras una publicación válida, nunca al guardar.

## Integraciones existentes

- **Decisión:** Validar HU-01 con correo y contraseña. La ayuda de contraseña (HU-01.1) y Google
  cuando está habilitado se conservan como comportamiento existente de la aplicación.
- **Motivo:** Las credenciales externas no son un prerrequisito para ninguna historia de HU-01.
- **Alternativas consideradas:** Diseñar un proveedor nuevo o hacer obligatorio Google. La
  historia no lo requiere y la plataforma dispone de una integración opcional.
