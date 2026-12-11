# Especificación: MVP de AnunciosYa

**Fecha de consolidación**: 2026-12-11
**Estado**: Funcionalidades del MVP implementadas; revisión de pagos disponible con datos de prueba.
**Entrada**: Historias y decisiones de los antiguos Releases 1 y 2.

AnunciosYa conecta a anunciantes regionales con visitantes que buscan empleo, inmuebles,
vehículos, artículos, servicios, negocios y otros avisos. El visitante explora sin cuenta.
El anunciante gestiona sus avisos y una cuenta revisora autorizada decide sobre los
comprobantes de publicación.

## Escenarios de usuario y pruebas

### US1 — Registrar y acceder a mi cuenta (P1)

Como anunciante, quiero acceder a mi panel para gestionar solo mis anuncios.

**Prueba independiente:** Registrar una cuenta con correo, iniciar sesión, abrir el panel y
cerrar sesión. Volver a abrir el panel sin sesión.

1. Dado un correo nuevo y una contraseña válida, al registrarme se crea mi cuenta y puedo
   iniciar sesión. Un registro por correo no abre sesión automáticamente.
2. Mientras escribo la contraseña de registro, puedo consultar qué reglas cumple y alternar
   su visibilidad sin perder lo escrito.
3. Con credenciales incorrectas se rechaza el acceso sin indicar si existe el correo. Después
   de cerrar sesión o vencer esta, el panel vuelve a pedir autenticación.
4. Si se habilita Google, puedo acceder con una identidad nueva o ya vinculada. Si el correo
   coincide con una cuenta anterior sin vincular, debo entrar en esa cuenta y vincularlo
   explícitamente.

### US2 — Crear y consultar un borrador (P1)

Como anunciante, quiero preparar un aviso por pantallas y decidir cuándo guardarlo.

**Prueba independiente:** Crear un anuncio válido, volver a «Mis anuncios» y comprobar con
otra cuenta y desde el catálogo público que solo el propietario puede verlo.

1. El formulario muestra información principal, ubicación y contacto uno por uno.
   «Continuar» valida la pantalla actual y «Atrás» conserva los datos.
2. «Guardar borrador» crea el aviso privado y muestra el resultado en «Mis anuncios».
   Abandonar el formulario antes del guardado no crea un aviso.
3. Una provincia incompatible, un contacto inválido o un dato obligatorio ausente impide
   guardar; se indica qué hay que corregir.
4. El propietario ve el título, categoría, ubicación y estado de sus avisos; si no tiene
   ninguno, ve un estado vacío.

### US3 — Buscar y contactar sin cuenta (P1)

Como visitante, quiero encontrar avisos relevantes y contactar directamente a quien los
publicó.

**Prueba independiente:** Buscar dos palabras con un filtro geográfico y otro de categoría;
paginar, abrir el detalle, probar sus medios de contacto y regresar a los mismos resultados.

1. Puedo combinar texto libre, departamento, provincia y categoría; cada resultado cumple
   todos los criterios activos. Cambiar o limpiar criterios vuelve a la primera página.
2. Una búsqueda sin coincidencias explica el resultado y permite modificar o limpiar los
   criterios.
3. El detalle muestra los datos del aviso y los medios de contacto publicados. Un teléfono
   compatible abre WhatsApp; un número incompatible se muestra como texto y un correo
   disponible abre el cliente de correo.
4. Un enlace inexistente, privado, retirado o vencido muestra «no disponible» con una
   opción de volver al catálogo, sin exponer el aviso ni sus datos de contacto.

### US4 — Enviar y corregir un comprobante (P1)

Como anunciante, quiero adjuntar la evidencia desde mi borrador y saber si requiere corrección.

**Prueba independiente:** Desde un borrador propio, descargar el QR ficticio, adjuntar un
comprobante de prueba y volver a «Mis anuncios» tras recargar.

1. La pantalla muestra S/ 5 como referencia y un QR descargable identificado como ficticio,
   sin pedir una transferencia real.
2. Con número de operación e imagen JPEG o PNG válida, el anuncio aparece «En revisión»,
   permanece privado y su propietario puede consultar el comprobante.
3. Un archivo inválido o un envío fallido permite reintentar sin publicar. Solo puede haber un
   intento pendiente por anuncio; mientras tanto el propietario no puede editarlo ni eliminarlo.
4. Si se rechaza, el propietario ve el motivo y puede reenviar desde el mismo aviso,
   conservando el historial de intentos mientras exista el anuncio.

### US5 — Revisar un comprobante y publicar (P1)

Como revisor autorizado, quiero resolver los comprobantes para que solo se publiquen
avisos aprobados.

**Prueba independiente:** Con dos borradores en revisión y una cuenta revisora distinta,
aprobar uno, rechazar el otro con motivo y comprobar la diferencia en ambos paneles y en el
catálogo.

1. La cuenta revisora tiene su propio panel, con bandeja paginada y acceso al detalle,
   referencia, importe y evidencia privada; no usa el panel ni el perfil del anunciante.
2. Al aprobar un envío pendiente elegible, registra la referencia coincidente y la fecha
   válida del abono cotejado. La decisión, la publicación y el inicio de la vigencia ocurren
   juntos.
3. El rechazo exige un motivo visible para el propietario y mantiene el aviso privado.
   Solo una cuenta autorizada y distinta del propietario puede tomar la decisión.
4. Una decisión repetida, un abono ya usado o una falla al publicar no generan una segunda
   publicación ni dejan el comprobante aprobado con el anuncio privado.

### US6 — Consultar la vigencia (P2)

Como anunciante, quiero saber cuándo vencen mis avisos y conservar su historial.

**Prueba independiente:** Consultar publicaciones de prueba justo antes y al alcanzar los
umbrales de 72 horas restantes y de vencimiento, tanto en el panel como en el catálogo.

1. Un anuncio elegible tiene 360 horas desde la publicación. El propietario ve la fecha y
   hora de Perú y los días restantes, redondeados hacia arriba y sin valores negativos.
2. El panel distingue activos con más de 72 horas, próximos a vencer con más de cero y hasta
   72 horas y vencidos. Los contadores consideran solo anuncios propios computables.
3. En el instante de vencimiento deja de aparecer en búsqueda y detalle público y permanece
   en el historial privado. Consultarlo o editarlo no lo reactiva.

### US7 — Editar, eliminar o retirar mis avisos (P2)

Como anunciante, quiero corregir avisos y decidir cuándo dejan de mostrarse.

**Prueba independiente:** Editar un borrador y un publicado propio, cancelar una eliminación,
confirmar otra y retirar un publicado vigente. Consultar sus resultados en ambos paneles.

1. Puedo editar un borrador sin revisión pendiente y una publicación propia, incluso vencida.
   Veo los datos actuales y puedo guardar o cancelar. La edición conserva identidad, pago,
   estado y fechas de publicación y vencimiento.
2. Si al guardar el aviso cambió o dejó de ser elegible, recibo una respuesta comprensible
   y el guardado no sobrescribe cambios ni aplica datos parcialmente.
3. Puedo eliminar permanentemente un borrador elegible después de confirmar la acción
   identificada por título. «Mis anuncios» se actualiza sin recargar manualmente.
4. Puedo retirar un publicado vigente después de confirmar. Deja de ser público,
   queda en el historial como retirado y no se puede volver a publicar.

### US8 — Actualizar mi perfil y reutilizar contactos (P2)

Como anunciante, quiero actualizar mi nombre y reutilizar teléfonos o correos para futuros avisos.

**Prueba independiente:** Guardar un contacto, usarlo al crear un anuncio, cambiar el perfil
y eliminar ese contacto. Verificar que el anuncio conserva su copia.

1. Puedo consultar y cambiar el nombre de mi perfil, y agregar o eliminar contactos con
   teléfono, correo o ambos. Un alta idéntica no crea un duplicado.
2. Con un contacto guardado queda preseleccionado al crear el aviso; si hay varios, elijo.
   Puedo agregar otro desde el formulario. El correo de acceso no se propone automáticamente.
3. Cambiar el perfil o sus contactos no publica sus datos ni modifica anuncios anteriores.
   Los datos inválidos se señalan sin sobrescribir lo guardado.

### Casos límite

- Un borrador nunca aparece en el catálogo por guardarlo, editarlo, abrir el pago o adjuntar
  el comprobante. La confirmación automática de la simulación antigua queda para regresión.
- Los anuncios demo y los históricos siguen las reglas de visibilidad que les correspondan;
  no se exige pago retroactivo ni se inventa una fecha de publicación para hacerlos vencer.
- Un anuncio ajeno, demo o inexistente no se puede gestionar desde un panel privado.
- Dos envíos simultáneos para el mismo anuncio no crean dos revisiones pendientes. Ante cambios
  de versión o estado antes de una acción, se vuelve a comprobar su elegibilidad.
- Un contacto ausente no se inventa. Abrir WhatsApp no garantiza que el número tenga cuenta.

## Requisitos

### Requisitos funcionales

- **FR-001 (US1)**: Registrar anunciantes con correo único válido y contraseña de 8 a 128
  caracteres con al menos una letra y un dígito decimal. La ayuda de registro refleja esas reglas
  en tiempo real, y la contraseña se oculta por defecto.
- **FR-002 (US1)**: Permitir iniciar y cerrar sesión; invalidar el acceso privado al cerrarla.
  Si Google está configurado, ofrecer registro/acceso y vinculación explícita a cuentas existentes.
- **FR-003 (US2)**: Crear solo un borrador privado tras guardado explícito. Validar título de
  5 a 120 caracteres, descripción de 20 a 5.000, una de las siete categorías, departamento y provincia
  compatibles, nombre de contacto y al menos un teléfono de 7 a 20 dígitos o correo válido. El
  importe del anuncio es opcional, en soles, con hasta dos decimales e independiente del pago.
- **FR-004 (US2)**: Mostrar en «Mis anuncios» solo anuncios de la cuenta, con título, categoría,
  ubicación y estado; comunicar éxito, errores corregibles y estado vacío.
- **FR-005 (US3)**: Ofrecer catálogo gratuito sin autenticación con un máximo de 20 resultados
  por página, del más reciente al más antiguo. Combinar filtros de ubicación y categoría con
  texto de hasta 120 caracteres: cada término debe aparecer en el título o la descripción sin
  distinguir mayúsculas ni tildes vocálicas. Admitir los 24 departamentos y Callao con 74 provincias
  seleccionadas y etiquetar la ciudad de referencia cuando difiera de la provincia.
- **FR-006 (US3)**: Conservar criterios al paginar o volver desde el detalle con contexto; reiniciar
  la página al cambiar o limpiar la búsqueda y ofrecer una salida cuando no haya resultados.
- **FR-007 (US3)**: Exponer solo avisos públicos vigentes o sin vigencia computable, con título,
  descripción en el detalle, categoría, ubicación e importe cuando exista. Mostrar solo el
  contacto elegido para ese anuncio: enlace de correo y WhatsApp para números compatibles,
  con teléfono como texto cuando no lo sea. Excluir contenidos privados, retirados y vencidos.
- **FR-008 (US4)**: Mostrar QR ficticio descargable y S/ 5 de referencia. Admitir un envío
  pendiente por borrador, con referencia e imagen privada válida. Mostrar «Pendiente de pago»,
  «En revisión» o «Pago rechazado» según corresponda; una corrección genera otro intento.
- **FR-009 (US4, US5)**: Limitar la evidencia al propietario y a revisores autorizados. El
  registro público no otorga revisión; el panel revisor es independiente y no permite
  decisiones sobre avisos propios.
- **FR-010 (US5)**: Registrar autor, fecha y resultado de la decisión. Al rechazar, exigir motivo;
  al aprobar, exigir referencia coincidente, fecha no futura y una verificación del abono.
  Impedir que se acredite dos veces el mismo abono o se apruebe más de un envío por anuncio.
- **FR-011 (US5, US6)**: Aprobar, publicar e iniciar la vigencia como una sola operación.
  Conservar estado y fechas de publicaciones anteriores sin pagos retroactivos.
- **FR-012 (US6)**: Aplicar automáticamente el límite de 360 horas y mostrar los contadores del
  propietario y la fecha de vencimiento en hora de Perú. Excluir borradores, retirados, demos
  y publicaciones sin fecha confiable de los contadores de vigencia.
- **FR-013 (US7)**: Validar propiedad, versión y estado al editar. Aplicar las reglas de creación
  al contenido editado y conservar fechas, pago y visibilidad. Permitir edición de publicados
  vencidos sin reactivarlos; bloquear edición y eliminación de borradores en revisión.
- **FR-014 (US7)**: Separar eliminación permanente de borrador y retiro de publicación vigente,
  exigir confirmación y revalidar la elegibilidad. El retiro conserva el aviso privado.
- **FR-015 (US8)**: Mantener privado el perfil y su lista de contactos. Validar las altas y
  no crear duplicados. Copiar al aviso el contacto elegido, con el nombre de perfil o
  «Contacto del anuncio» si no tiene nombre; no cambiar el correo de acceso con este flujo.
- **FR-016 (US1–US8)**: Verificar sesión, permisos y propiedad en cada operación privada según
  corresponda. Tras validaciones o conflictos, conservar datos previos y evitar éxitos falsos.
  Los flujos principales deben funcionar por teclado, con etiquetas legibles y sin desbordamiento
  horizontal en móvil, tableta y escritorio.

### Entidades principales

- **Cuenta y sesión**: Identidad autenticada, perfil privado y permiso explícito de revisión si aplica.
- **Contacto guardado**: Combinación de medios bajo control de la cuenta. Un anuncio conserva
  la copia que el anunciante eligió publicar.
- **Anuncio**: Contenido, categoría, ubicación, contacto, importe opcional, procedencia y estado.
  Una publicación de anunciante puede vencer o retirarse y quedar en su historial.
- **Comprobante y decisión**: Intento privado de un anuncio con referencia e imagen; la
  decisión relaciona al revisor, la fecha, el resultado y el motivo de rechazo o datos cotejados.
- **Ubicación y búsqueda**: Catálogo de departamentos y provincias, criterios combinables y
  página de resultados públicos.

## Criterios de éxito

### Resultados medibles

- **SC-001 (US1)**: Se puede completar un registro válido en menos de dos minutos e ingresar
  al panel en menos de un minuto; el 100 % de accesos al panel sin sesión válida se rechaza.
- **SC-002 (US2, US7, US8)**: Se puede guardar un borrador válido en menos de cinco minutos.
  Ningún cambio del perfil actualiza contactos de avisos previos; desde el panel del anunciante
  no se pueden consultar ni modificar anuncios ajenos.
- **SC-003 (US3)**: El 100 % de resultados cumple todos los filtros y contiene hasta 20 anuncios
  por página. Una visita anónima puede abrir un detalle desde los resultados y encontrar sus
  datos principales y contacto en menos de un minuto.
- **SC-004 (US4, US5)**: Cero borradores pendientes, en revisión o rechazados se muestran en
  el catálogo. Cada aprobación válida habilita una sola publicación y una única fecha de inicio.
- **SC-005 (US6, US7)**: En el instante de vencimiento o tras un retiro confirmado, el aviso
  deja de ser público y permanece en el historial privado. El propietario puede identificar el
  vencimiento de un anuncio vigente en menos de 30 segundos.
- **SC-006 (US1–US8)**: Los recorridos principales se pueden completar con teclado y sin
  desplazamiento horizontal en móvil, tableta y escritorio.

## Supuestos y límites del MVP

- El flujo de prueba usa comprobantes de ejemplo. Habilitar el cobro real requiere configurar
  el QR del titular, destinatario y aplicación compatible, avisar cuando el cobro no esté
  disponible y validar el piloto comercial sin activaciones simuladas. Véanse las tareas
  pendientes en [tasks.md](tasks.md).
- La administración general (HU-05), moderación de contenido, gestión de usuarios, mensajería
  interna, recuperación de contraseña, guardado automático, renovación, reembolsos y
  pasarela de pago quedan fuera de este alcance. No se renumeran las HU originales.

## Trazabilidad

Esta es la especificación vigente. Los documentos de origen conservan los criterios, contratos
y decisiones de cada etapa; ante discrepancias de alcance prevalece esta especificación.

| Historia vigente | Especificaciones de origen |
| --- | --- |
| US1 | [HU-01](../../specs/001-roles-autenticacion/spec.md), [HU-01.1](referencias/backlog/spec.md#hu-011--ayuda-de-contraseña-en-el-registro) |
| US2 | [HU-02](../../specs/002-creacion-anuncios/spec.md), [HU-02.1](referencias/backlog/spec.md#hu-021--creación-por-pantallas-y-guardado-manual-del-anuncio) |
| US3 | [HU-03](../../specs/003-busqueda-publica/spec.md), [HU-03.1](referencias/backlog/spec.md#hu-031--búsqueda-por-palabras-clave), [HU-06](../../specs/005-detalle-contacto/spec.md), [HU-06.1](referencias/backlog/spec.md#hu-061--contacto-por-whatsapp-teléfono-o-correo) |
| US4 | [HU-04 (simulación histórica)](../../specs/004-pagos-publicacion/spec.md), [HU-04.1](../../specs/004-pagos-publicacion/comprobantes/spec.md), [HU-11](../../specs/010-validacion-pagos/spec.md) |
| US5 | [HU-11](../../specs/010-validacion-pagos/spec.md) |
| US6 | [HU-07](../../specs/006-vencimiento-anuncios/spec.md) |
| US7 | [HU-08](../../specs/007-edicion-anuncios/spec.md), [HU-09](../../specs/008-eliminacion-retiro/spec.md) |
| US8 | [HU-10 y HU-10.1](../../specs/009-perfil-contactos/spec.md) |
