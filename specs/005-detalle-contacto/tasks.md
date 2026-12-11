# Tareas: HU-06 Detalles y contacto de anuncios

**Entrada**: Diseño de `/specs/005-detalle-contacto/`

**Prerequisitos**: `plan.md`, `spec.md`, `research.md`, `data-model.md` y
`contracts/public-ad-detail-api.md`.

**Pruebas**: La constitución requiere pruebas automatizadas que cubran éxitos, límites de privacidad
y errores. La funcionalidad existente ya tiene pruebas relevantes; las tareas indican dónde
completarlas o ajustarlas.

**Organización**: tareas agrupadas por historia para permitir implementación y validación
incrementales. La especificación figura como borrador y el código ya contiene parte del flujo; las
tareas se centran en completar o corregir el comportamiento documentado.

## Fase 1: Preparación

**Propósito**: verificar el entorno y los puntos existentes antes de cambiar la funcionalidad.

- [ ] T001 Confirmar los comandos locales de desarrollo y pruebas de detalle en `README.md`, `backend/pyproject.toml` y `frontend/package.json`

## Fase 2: Fundamentos compartidos

**Propósito**: asegurar el endpoint público, la política común de visibilidad y el contrato de
respuesta que requieren las historias.

- [ ] T002 [P] Confirmar el montaje del router de anuncios bajo `/api/v1` y la ruta pública de detalle en `backend/app/api/v1/router.py` y `backend/app/ads/public_router.py`
- [ ] T003 [P] Confirmar que las respuestas públicas del detalle solo serializan los campos permitidos del anuncio en `backend/app/ads/schemas.py`
- [ ] T004 Confirmar que búsqueda y detalle aplican la misma regla de visibilidad (`PUBLIC` y no vencido) en `backend/app/ads/repository.py`

**Punto de control**: rutas, esquema y regla de privacidad están alineados con el contrato de
`specs/005-detalle-contacto/contracts/public-ad-detail-api.md`.

## Fase 3: Historia de usuario 1 — Consultar detalle desde resultados (Prioridad: P1)

**Objetivo**: abrir desde resultados un detalle público que presenta información completa,
ubicación y los datos de contacto disponibles, y permite continuar la búsqueda.

**Prueba independiente**: sin iniciar sesión, abrir un resultado, comprobar título, descripción,
categoría, ubicación y contacto publicado; volver y verificar que se conserva el contexto de
búsqueda cuando se llegó desde resultados.

### Pruebas de la historia

- [ ] T005 [P] [US1] Completar pruebas de contrato para campos del detalle y omisión de canales opcionales en `backend/tests/contract/test_public_ad_detail_api.py`
- [ ] T006 [P] [US1] Completar pruebas de contenido, canales opcionales y retorno con filtros/página en `frontend/tests/unit/PublicAdDetail.test.tsx`

### Implementación de la historia

- [ ] T007 [US1] Asegurar que el contrato de `GET /api/v1/ads/{ad_id}` incluye título, descripción, categoría, precio opcional, ubicación, nombre de contacto y fechas sin campos privados en `backend/app/ads/schemas.py` y `backend/app/ads/public_router.py`
- [ ] T008 [US1] Asegurar que la página carga y presenta solo los campos disponibles del detalle en `frontend/src/features/ad-detail/AdDetailPage.tsx`
- [ ] T009 [US1] Representar canales opcionales sin campos vacíos ni datos inferidos; conservar la extensión WhatsApp existente y no agregar `tel:` ni mensajería en `frontend/src/features/ad-detail/AdContactPanel.tsx`
- [ ] T010 [US1] Pasar el contexto de búsqueda desde las tarjetas y validar el destino de regreso para visitas con y sin contexto en `frontend/src/features/search/AdCard.tsx` y `frontend/src/features/ad-detail/AdDetailPage.tsx`
- [ ] T011 [US1] Verificar que la ruta `/anuncios/:id` está dentro del layout público y abre sin autenticación en `frontend/src/app/AppRouter.tsx`

**Punto de control**: el detalle de un anuncio visible se puede abrir anónimamente y regresar a la
búsqueda sin perder los filtros disponibles.

## Fase 4: Historia de usuario 2 — Restringir detalles a contenido público (Prioridad: P1)

**Objetivo**: evitar que un borrador, anuncio privado, retirado o vencido revele contenido o
contacto, incluso si se conoce su identificador.

**Prueba independiente**: solicitar un anuncio público y un borrador por UUID; solo el anuncio
público debe devolver el detalle. Confirmar también que uno retirado o vencido no filtra información.

### Pruebas de la historia

- [ ] T012 [P] [US2] Completar pruebas de integración de detalle público, borrador y visibilidad por vencimiento en `backend/tests/integration/test_public_ad_detail_visibility.py` y `backend/tests/integration/test_public_ads.py`
- [ ] T013 [P] [US2] Verificar en pruebas de contrato que el detalle excluye propietario, estado interno y datos privados de cuenta en `backend/tests/contract/test_public_ad_detail_api.py`
- [ ] T014 [P] [US2] Verificar que carga y error no renderizan descripción ni contacto antes de confirmar disponibilidad en `frontend/tests/unit/PublicAdDetail.test.tsx`

### Implementación de la historia

- [ ] T015 [US2] Resolver el detalle mediante la consulta pública compartida y convertir registros no visibles en ausencia de anuncio público en `backend/app/ads/repository.py` y `backend/app/ads/service.py`
- [ ] T016 [US2] Mantener el DTO público acotado a datos publicados del anuncio y excluir `source`, `status`, `owner_advertiser_id` y datos del perfil en `backend/app/ads/schemas.py`
- [ ] T017 [US2] Asegurar que la interfaz no representa datos del anuncio hasta completar correctamente la carga pública en `frontend/src/features/ad-detail/AdDetailPage.tsx`

**Punto de control**: el backend y el frontend impiden mostrar datos privados y la visibilidad
incluye la expiración vigente del MVP.

## Fase 5: Historia de usuario 3 — Manejar anuncios inexistentes (Prioridad: P2)

**Objetivo**: presentar un estado genérico de no disponibilidad y una acción para volver al
catálogo, sin distinguir un borrador de un anuncio inexistente.

**Prueba independiente**: consultar un UUID válido inexistente y uno de un anuncio privado;
ambos deben comunicar “Anuncio no disponible” y ofrecer retorno. Un UUID malformado puede seguir
siendo un error de validación `422`.

### Pruebas de la historia

- [ ] T018 [P] [US3] Completar pruebas de contrato para respuestas `404` equivalentes ante anuncio inexistente y no público, y `422` para UUID malformado en `backend/tests/contract/test_public_ad_detail_api.py`
- [ ] T019 [P] [US3] Completar pruebas de estado no disponible, enlace de retorno y ausencia de datos parciales en `frontend/tests/unit/PublicAdDetail.test.tsx`

### Implementación de la historia

- [ ] T020 [US3] Devolver el mismo error público “Anuncio no disponible” para UUID válidos sin detalle público en `backend/app/ads/public_router.py`
- [ ] T021 [US3] Mostrar el estado no disponible y un enlace a `/anuncios` sin revelar la causa del rechazo en `frontend/src/features/ad-detail/AdDetailPage.tsx` y `frontend/src/features/ad-detail/NotAvailablePage.tsx`
- [ ] T022 [US3] Mantener un mensaje genérico para fallos distintos de 404 y evitar renderizar datos parciales en `frontend/src/features/ad-detail/AdDetailPage.tsx`

**Punto de control**: recurso no disponible e inexistente tienen presentación equivalente; la
navegación de retorno funciona también para visita directa.

## Fase 6: Pulido y validación transversal

**Propósito**: comprobar accesibilidad, adaptación responsive y ejecución reproducible del flujo.

- [ ] T023 [P] Verificar etiquetas semánticas, foco y uso por teclado de los enlaces de contacto y retorno en `frontend/tests/e2e/visitor-flow.spec.ts`
- [ ] T024 [P] Verificar que el detalle y el panel de contacto no producen desbordamiento horizontal en móvil, tableta o escritorio en `frontend/tests/e2e/visitor-flow.spec.ts`
- [ ] T025 Ejecutar las pruebas de contrato, integración, unidad y E2E descritas en `specs/005-detalle-contacto/quickstart.md`
- [ ] T026 Actualizar el contrato si se modifica la respuesta o el manejo de errores del detalle en `specs/005-detalle-contacto/contracts/public-ad-detail-api.md`

## Dependencias y orden de ejecución

### Dependencias entre fases

- **Preparación (Fase 1)**: no depende de otras fases.
- **Fundamentos (Fase 2)**: depende de preparación y bloquea las historias.
- **US1 y US2 (Fases 3 y 4)**: ambas dependen de fundamentos. El detalle público y su política de
  privacidad pueden desarrollarse en paralelo, coordinando el contrato del DTO.
- **US3 (Fase 5)**: depende de la ruta y estados de carga implementados en US1; la equivalencia de
  errores del backend puede trabajarse en paralelo con el estado visual.
- **Pulido (Fase 6)**: depende de las historias que se quieran entregar.

### Dependencias entre historias

- **US1 (P1)**: puede empezar tras los fundamentos y no depende de otras historias.
- **US2 (P1)**: puede empezar tras los fundamentos; prueba el límite de acceso independientemente
  de las acciones de contacto de US1.
- **US3 (P2)**: necesita la ruta de detalle y los estados de carga de US1; puede implementarse antes
  o después de US2.

## Oportunidades de paralelismo

- T002 y T003 pueden ejecutarse en paralelo en archivos distintos; T005 y T006 también, al separar
  pruebas backend y frontend.
- En US2, T012, T013 y T014 trabajan en archivos de prueba distintos y pueden avanzarse en
  paralelo. T015 y T016 son tareas backend distintas; T017 corresponde al frontend.
- En US3, T018 y T019 pueden avanzarse en paralelo; T020 (backend) y T021 (frontend) pueden
  implementarse en paralelo tras acordar el contrato de error.
- T023 y T024 son comprobaciones independientes sobre el recorrido E2E; T026 es una tarea
  documental paralelizable cuando el comportamiento ya esté acordado.

## Ejemplo de ejecución paralela: US1

```text
Trabajar en paralelo:
- T005: contrato API en backend/tests/contract/test_public_ad_detail_api.py
- T006: comportamiento UI en frontend/tests/unit/PublicAdDetail.test.tsx

Después de confirmar el DTO:
- Backend: T007
- Frontend: T008 y T009
- Integración de navegación: T010 y verificación de ruta T011
```

## Estrategia de implementación

### MVP sugerido: US1

1. Completar preparación y fundamentos.
2. Entregar consulta anónima de detalle, datos publicados y regreso desde resultados.
3. Validar US1 independientemente con el contrato API y pruebas de UI.
4. Completar US2 para cerrar el límite de privacidad y luego US3 para recursos no disponibles.

### Entrega incremental

1. Fase 1 y 2: confirmar API, DTO y regla de visibilidad vigente.
2. US1: mostrar el detalle y contacto de anuncios disponibles.
3. US2: asegurar que solo se expongan anuncios públicos no vencidos.
4. US3: completar el estado no disponible y retorno al catálogo.
5. Ejecutar validación responsive, accesible e integral desde `quickstart.md`.
