# Guía de validación: MVP de AnunciosYa

Desde la raíz, ejecutar `npm run dev` con los [requisitos locales](../../README.md#requisitos-locales).
Abrir `http://127.0.0.1:5173`. El backend local expone su documentación en `http://127.0.0.1:8000/docs`.

## Validación manual

1. Abrir el catálogo en una sesión anónima. Combinar dos palabras con ubicación y categoría,
   paginar y verificar que los criterios se conservan al volver del detalle.
2. Registrar un anunciante, guardar un contacto y crear un borrador con el formulario por pantallas.
   Verificar que aparece solo en «Mis anuncios». Cambiar el perfil y comprobar que el anuncio
   conserva el contacto elegido.
3. Preparar otra cuenta con permiso revisor según la
   [guía local de HU-11](../../specs/010-validacion-pagos/quickstart.md). Usar el QR ficticio y
   un comprobante de prueba. Verificar el estado «En revisión», la evidencia privada y el bloqueo
   de edición y eliminación del borrador.
4. Rechazar con motivo y volver a enviar desde la cuenta propietaria. Aprobar el nuevo intento con
   la cuenta revisora y comprobar que solo entonces aparece en el catálogo, con 360 horas de
   vigencia desde la publicación.
5. Editar una publicación sin alterar su vigencia, retirar otra publicación vigente y eliminar un
   borrador elegible previa confirmación. Verificar el catálogo y el historial privado. El límite
   exacto de vencimiento se comprueba con los datos controlados de las pruebas automatizadas.

## Pruebas automatizadas

Ejecutar el [gate del MVP](../../README.md#gate-del-mvp), que reúne las verificaciones de
backend y frontend. Playwright prepara una base con sufijo `_test`; véanse los prerrequisitos en
[Pruebas end-to-end](../../README.md#pruebas-end-to-end).
