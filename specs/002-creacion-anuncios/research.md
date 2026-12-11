# Investigación: HU-02 Creación de anuncios

## Guardado y publicación

- **Decisión:** Crear `ADVERTISER/DRAFT` únicamente al confirmar «Guardar borrador». La
  aprobación de [HU-11](../010-validacion-pagos/spec.md) es la que lo publica.
- **Motivo:** La [constitución](../../.specify/memory/constitution.md) y el
  [MVP vigente](../../docs/mvp/spec.md) refieren un borrador privado, y
  [HU-02.1](../../docs/mvp/referencias/backlog/spec.md#hu-021--creación-por-pantallas-y-guardado-manual-del-anuncio)
  ya documenta el guardado manual. Los anuncios públicos existentes mantienen las reglas de
  visibilidad de su estado y vigencia.
- **Alternativas consideradas:** Publicar al guardar, como en la HU-02 histórica, o crear un
  anuncio automáticamente al avanzar por pantallas. Ambas opciones contradicen el MVP.

## Formulario y catálogos

- **Decisión:** Reutilizar `AdForm` en modo de tres pantallas, los catálogos de categorías y
  ubicaciones, y la validación de `AdCreateRequest` en el servidor. Al cambiar de departamento
  se limpia la provincia elegida; al guardar, la API comprueba la relación de nuevo.
- **Motivo:** Se conserva lo ingresado al volver atrás y se devuelve al usuario a los datos
  que debe corregir cuando el servidor indica errores de campo. Los catálogos evitan aceptar
  una combinación que solo parezca válida en la interfaz.
- **Alternativas consideradas:** Formulario nuevo con reglas duplicadas o validación final
  solo en cliente. Incrementan la divergencia entre creación, edición y persistencia.

## Contactos e importe

- **Decisión:** Reutilizar el directorio privado de contactos de HU-10.1 y copiar los datos
  elegidos al anuncio. Mantener el importe opcional en soles, con el límite decimal vigente,
  separado del importe de publicación.
- **Motivo:** Cambiar el perfil o eliminar un contacto no debe alterar el contacto de un
  anuncio guardado. Agregar un contacto desde el formulario es una acción independiente;
  abandonar el formulario después de guardarlo no crea un anuncio.
- **Alternativas consideradas:** Usar el correo de acceso por defecto, guardar solo una
  referencia al contacto o mezclar el precio con el pago del aviso. Ninguna respeta la
  separación entre identidad, datos del anuncio y cobro de publicación.

## Propiedad y navegación del listado

- **Decisión:** Derivar el propietario de la sesión; conservar la consulta paginada de
  anuncios propios. Completar en el cliente la navegación que ya soporta la API.
- **Motivo:** `advertiserAdsApi.list(page)` admite solicitar otra página, pero
  `MyAdsPage` inicia en la primera y no ofrece navegación. Las cuentas con más avisos que
  el tamaño de página deben poder consultar los restantes para cumplir FR-010 y SC-005.
- **Alternativas consideradas:** Aceptar un identificador de propietario del cliente o
  cargar todos los registros en una sola respuesta. Se conserva el aislamiento en servidor
  y una respuesta acotada, sin introducir una ruta adicional.
