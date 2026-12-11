---
description: "Tareas de verificación y cierre de HU-02 Creación de anuncios"
---

# Tareas: HU-02 Creación de anuncios

**Entrada:** [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contrato REST y web](contracts/ads.md) y
[guía de validación](quickstart.md).

**Formato:** `[ID] [P?] [US?] descripción y rutas desde la raíz`. Las casillas quedan
pendientes hasta que se ejecute la tarea. `[P]` indica trabajo paralelizable dentro de la fase
según las condiciones de ejecución indicadas abajo.

## Implementación existente

| Historia | Componentes reutilizados | Trabajo de esta lista |
| --- | --- | --- |
| US1 — Crear y guardar un borrador | [Formulario por pantallas](../../frontend/src/features/advertiser/AdForm.tsx), [contactos guardados](../../frontend/src/features/advertiser/SavedContacts.tsx) y [servicio de anuncios](../../backend/app/ads/service.py). | Verificar el guardado manual, la validación de datos y la privacidad del borrador. |
| US2 — Consultar mis anuncios | [Listado privado en la API](../../backend/app/ads/repository.py) y [pantalla «Mis anuncios»](../../frontend/src/features/advertiser/MyAdsPage.tsx). | Verificar propiedad y completar la [navegación entre páginas](plan.md#brecha-detectada-en-mis-anuncios). |

La publicación inmediata de la HU-02 original se evalúa según el [plan vigente](plan.md#revisión-de-la-constitución):
guardar crea un borrador privado. La publicación posterior corresponde a
[HU-11](../010-validacion-pagos/spec.md).

## Fase 1 — Preparación

- [ ] T001 Preparar el entorno de `README.md` y `specs/002-creacion-anuncios/quickstart.md` con catálogos, dos anunciantes de prueba y una sesión anónima. Confirmar que `backend/tests/conftest.py` y `backend/scripts/reset-e2e-database.ps1` apuntan a una base dedicada con sufijo `_test`.

## Fase 2 — Fundamentos compartidos

- [ ] T002 [P] Verificar las reglas de identidad, procedencia y estado en `backend/app/ads/models.py`, `backend/app/ads/service.py` y `backend/app/auth/dependencies.py`. Comprobar estas restricciones del modelo:
  - `id`: «UUID, clave primaria.»
  - `source`, `owner_advertiser_id`: «La creación privada asigna `ADVERTISER` y el UUID del anunciante autenticado. Es una referencia obligatoria para esa procedencia. Un `DEMO` no tiene propietario y no aparece en las consultas privadas.»
  - `status`: «`DRAFT`, `PUBLIC` o `WITHDRAWN`. El servicio fija `DRAFT` para toda creación privada. El vencimiento se calcula por separado con `expires_at`.»
  - `created_at`, `updated_at`: «Fecha y hora con zona horaria, obligatorias.»
  - `published_at`, `expires_at`, `withdrawn_at`: «Nulos al crear. Las funcionalidades de publicación, vencimiento y retiro administran estos campos.»
- [ ] T003 [P] Verificar que el catálogo de `backend/app/locations/router.py` devuelve provincias por departamento y que `frontend/src/features/advertiser/AdForm.tsx` pasa las opciones a `frontend/src/features/advertiser/LocationSelect.tsx`. Contrastar la relación en `backend/migrations/versions/0002_ads.py`: «UUID obligatorios. La provincia debe existir y pertenecer al departamento seleccionado. La referencia compuesta protege esa relación en PostgreSQL.»

## Fase 3 — US1: Crear y guardar un borrador (P1)

**Objetivo:** Que un anunciante pueda preparar un aviso en tres pantallas y guardarlo como borrador sin publicarlo (FR-001–FR-009 y FR-011 según el MVP vigente).

**Prueba independiente:** Completar información, ubicación y contacto, volver atrás y confirmar que se conservan los datos. Guardar debe mostrar el aviso en el espacio del dueño y mantenerlo fuera de la búsqueda y del detalle públicos. Abandonar antes de guardar o enviar datos inválidos no debe crear otro anuncio.

- [ ] T004 [P] [US1] Ejecutar `backend/tests/unit/test_ad_schemas.py` y contrastar los límites de `AdCreateRequest` en `backend/app/ads/schemas.py` con el modelo:
  - `title`, `description`: «Título de 5 a 120 caracteres y descripción de 20 a 5.000, después de recortar espacios. Ambos son obligatorios.»
  - `category`: «Una categoría obligatoria: `LABORAL` (Empleo), `INMUEBLES`, `VEHICULOS`, `COMERCIAL` (Artículos), `SERVICIOS`, `NEGOCIOS` u `OTROS`.»
  - `price`: «Opcional, `NUMERIC(10,2)`, entre S/ 0,00 y S/ 99 999 999,99, con hasta dos decimales. No es el importe por publicar.»
  - `contact_name`: «Nombre obligatorio, de 1 a 120 caracteres tras recortar espacios.»
  - `contact_phone`, `contact_email`: «Al menos uno válido. El teléfono admite espacios, paréntesis, guiones y prefijo `+`; se normaliza a 7–20 dígitos, conservando el `+` inicial si existe. El correo debe tener formato válido y se almacena en minúsculas. Los valores vacíos se normalizan a `null`.»
- [ ] T005 [P] [US1] Validar el recorrido existente de `frontend/src/features/advertiser/AdForm.tsx`, `frontend/src/features/advertiser/CreateAdPage.tsx` y `frontend/src/features/advertiser/SavedContacts.tsx` siguiendo `specs/002-creacion-anuncios/quickstart.md`: «Continuar» valida, «Atrás» conserva los datos, cambiar de departamento limpia la provincia y guardar un contacto no envía el anuncio. Comprobar preselección de un contacto único, elección entre varios y copia de sus medios al borrador.
- [ ] T006 [US1] Verificar `POST /api/v1/advertiser/ads` con los casos de `backend/tests/integration/test_advertiser_ads.py` y el contrato de `specs/002-creacion-anuncios/contracts/ads.md`: `201` asigna el propietario de la sesión y devuelve `ADVERTISER/DRAFT`; una provincia incompatible o un campo no editable devuelve `422`, un guardado sin CSRF devuelve `403` y un fallo de persistencia no deja una fila. Confirmar en `frontend/src/features/advertiser/CreateAdPage.tsx` que los errores no producen un aviso de éxito.
- [ ] T007 [US1] Ejecutar `backend/tests/contract/test_public_ad_detail_api.py` y `backend/tests/integration/test_public_ad_search.py` para verificar que un borrador no aparece en búsqueda y su detalle devuelve el mismo `404` que un ID inexistente. Confirmar que los avisos elegibles ya publicados siguen accesibles según `specs/002-creacion-anuncios/quickstart.md`.

## Fase 4 — US2: Consultar mis anuncios (P1)

**Objetivo:** Que el anunciante encuentre sus avisos, con título, categoría, ubicación y estado, en todas las páginas disponibles (FR-010, FR-012 y SC-005).

**Prueba independiente:** Preparar una cuenta A con 21 avisos propios y una cuenta B con un aviso distinto. Con A, abrir «Mis anuncios», avanzar hasta el aviso más antiguo y volver a la primera página. Ninguna página debe incluir avisos de B. En una sesión anónima, la ruta privada debe solicitar login.

- [x] T008 [P] [US2] Añadir en `frontend/tests/unit/AdvertiserAds.test.tsx` una regresión con dos respuestas de `GET /api/v1/advertiser/ads`: comprobar que aparecen controles cuando hay varias páginas, que se solicita `?page=2` al avanzar, que se sustituye el contenido y que se puede volver a la página 1. Reproducir el fallo antes de T010. Conservar casos de listado vacío y errores; verificar que, si tras eliminar el último aviso de una página queda otra página válida, se muestre esa página.
- [x] T009 [P] [US2] Validar en `backend/tests/integration/test_advertiser_ads.py` y `specs/002-creacion-anuncios/contracts/ads.md` el aislamiento de dos anunciantes, el `401` anónimo y el `404` uniforme para detalle ajeno o inexistente. Con datos de prueba, consultar páginas 1 y 2 del listado existente y comprobar orden descendente por creación e ID, metadatos coherentes y ausencia de avisos de otra cuenta.
- [x] T010 [US2] Conectar en `frontend/src/features/advertiser/MyAdsPage.tsx` la paginación existente de `frontend/src/features/advertiser/api.ts`; reutilizar los controles accesibles de `frontend/src/features/search/Pagination.tsx` con etiqueta para «Mis anuncios». Usar la página y el total devueltos por la API, mantener distinguibles la carga, el error y el listado vacío, y volver a una página válida si la actual deja de existir tras eliminar su último aviso. Mantener las acciones y mensajes existentes. Ejecutar la regresión de T008.
- [x] T011 [US2] Comprobar en `frontend/src/features/advertiser/MyAdsPage.tsx` y `frontend/src/features/advertiser/MyAdCard.tsx` el recorrido de dos cuentas de `specs/002-creacion-anuncios/quickstart.md`: las tarjetas muestran título, categoría, ubicación y estado; se puede localizar un aviso más antiguo y la cuenta sin avisos sigue mostrando el estado vacío.

## Fase 5 — Validación final

- [x] T012 Ejecutar `frontend/tests/e2e/advertiser-flow.spec.ts` en móvil, tableta y escritorio y revisar manualmente la navegación del listado por teclado. Registrar en `specs/002-creacion-anuncios/quickstart.md` el tiempo de guardado (objetivo: menos de cinco minutos), foco, etiquetas, ausencia de desbordamiento y resultados de las comprobaciones ejecutadas.

## Dependencias y ejecución paralela

```text
T001 → T002 + T003
       ├─ US1: T004 + T005 → T006 → T007
       └─ US2: T008 + T009 → T010 → T011
US1 + US2 → T012
```

- **Fundamentos:** T002 y T003 revisan archivos distintos y no modifican el esquema.
- **US1:** T004 puede ejecutarse junto con T005: validación de esquemas en backend y
  recorrido del formulario en el entorno de desarrollo.
- **US2:** T008 y T009 pueden ejecutarse en paralelo: la regresión nueva usa respuestas
  simuladas en Vitest, mientras que la verificación del contrato usa PostgreSQL.
- **Entre historias:** US2 usa los anuncios propios de prueba, por lo que no espera a la
  validación del formulario. Ejecutar en serie T006, T007, T009 y T012 cuando usen la
  misma base `_test`, porque las suites la reinicializan.

## Estrategia de implementación

1. **MVP:** completar preparación y fundamentos y validar US1 con el recorrido de
   guardado privado, errores de campos y exclusión del catálogo público.
2. **Incremento siguiente:** cerrar US2 con navegación privada entre páginas sin cambiar
   el contrato REST ni las reglas de propiedad.
3. **Cierre:** ejecutar T012 y registrar los resultados de aceptación.
