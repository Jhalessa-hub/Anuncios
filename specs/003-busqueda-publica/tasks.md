# Tareas: HU-03 Búsqueda pública de anuncios

**Entrada**: Diseño en `/specs/003-busqueda-publica/`

**Prerequisitos**: `plan.md`, `spec.md`, `research.md`, `data-model.md` y
`contracts/public-search-api.md`.

**Organización**: fases agrupadas por historia para que cada entrega pueda probarse de forma
independiente. Esta característica ya figura como implementada; las tareas describen una ruta
incremental para completar o corregir HU-03 sin alterar otros flujos.

## Fase 1: Preparación

**Propósito**: confirmar los puntos de entrada y las herramientas existentes, sin agregar
dependencias o modificar configuración de despliegue.

- [ ] T001 Confirmar en `README.md` los comandos locales de inicio y en `frontend/package.json` y `backend/pyproject.toml` los comandos/dependencias de pruebas aplicables a HU-03

## Fase 2: Fundamentos compartidos

**Propósito**: asegurar que rutas, contrato común y políticas de visibilidad estén disponibles antes
de completar las historias.

- [ ] T002 [P] Verificar que el router público de anuncios y el router de ubicaciones estén montados bajo `/api/v1` en `backend/app/api/v1/router.py`
- [ ] T003 [P] Verificar que la respuesta del listado y las opciones de ubicación sigan los contratos de `specs/003-busqueda-publica/contracts/public-search-api.md` en `backend/app/ads/schemas.py` y `backend/app/locations/schemas.py`
- [ ] T004 Confirmar que el filtro compartido de visibilidad pública excluye borradores, retirados y vencidos en `backend/app/ads/repository.py`

**Punto de control**: rutas, esquemas y visibilidad común verificados; no modificar configuración de
GitHub ni secretos.

## Fase 3: Historia de usuario 1 — Explorar anuncios públicos (Prioridad: P1)

**Objetivo**: permitir a una persona visitante consultar sin registro un catálogo paginado que solo
muestre anuncios públicos y resúmenes seguros.

**Prueba independiente**: abrir `/anuncios` sin sesión, comprobar anuncios demo y de anunciantes
visibles, avanzar y retroceder entre páginas y confirmar que la respuesta no expone descripción,
contacto ni anuncios privados.

### Pruebas de la historia

- [ ] T005 [P] [US1] Añadir o ajustar pruebas de integración para acceso anónimo, resumen sin datos privados y exclusión de borradores en `backend/tests/integration/test_public_ad_search.py`
- [ ] T006 [P] [US1] Añadir o ajustar pruebas de interfaz para listado anónimo y paginación en `frontend/tests/unit/PublicSearch.test.tsx`

### Implementación de la historia

- [ ] T007 [US1] Asegurar que `GET /api/v1/ads` devuelve resúmenes paginados con un máximo de 20 elementos, orden `created_at DESC, id DESC` y metadatos correctos en `backend/app/ads/public_router.py` y `backend/app/ads/repository.py`
- [ ] T008 [US1] Asegurar que la ruta pública `/anuncios` renderiza el estado de resultados y estados de carga/error sin requerir autenticación en `frontend/src/app/AppRouter.tsx` y `frontend/src/features/search/SearchPage.tsx`
- [ ] T009 [US1] Asegurar que las tarjetas del listado muestran título, categoría, departamento y provincia sin descripción ni datos de contacto en `frontend/src/features/search/AdResultsList.tsx` y `frontend/src/features/search/AdCard.tsx`
- [ ] T010 [US1] Asegurar que los controles de paginación conservan parámetros vigentes y presentan navegación accesible en `frontend/src/features/search/Pagination.tsx` y `frontend/src/features/search/SearchPage.tsx`
- [ ] T011 [US1] Completar el flujo E2E anónimo de listado, detalle y retorno a resultados en `frontend/tests/e2e/visitor-flow.spec.ts`

**Punto de control**: US1 se puede demostrar sin completar filtros combinados ni estado vacío.

## Fase 4: Historia de usuario 2 — Combinar filtros geográficos y de categoría (Prioridad: P1)

**Objetivo**: filtrar anuncios por departamento, provincia y categoría en combinación, limpiar
criterios y conservarlos al paginar.

**Prueba independiente**: seleccionar un departamento, una provincia compatible y una categoría;
comprobar que todos los resultados coinciden con los tres criterios, que una provincia incompatible
no se aplica y que limpiar filtros restablece el catálogo.

### Pruebas de la historia

- [ ] T012 [P] [US2] Añadir o ajustar pruebas de combinación de filtros, departamento aislado y provincia incompatible en `backend/tests/integration/test_public_ad_search.py`
- [ ] T013 [P] [US2] Añadir o ajustar pruebas de selección dependiente, limpieza y filtros conservados en URL/paginación en `frontend/tests/unit/PublicSearch.test.tsx`

### Implementación de la historia

- [ ] T014 [US2] Validar existencia del departamento y pertenencia de la provincia seleccionada antes de ejecutar la búsqueda en `backend/app/ads/service.py`
- [ ] T015 [US2] Aplicar simultáneamente filtros opcionales de departamento, provincia y categoría a la consulta pública en `backend/app/ads/repository.py`
- [ ] T016 [US2] Cargar los catálogos geográficos y limpiar la provincia al cambiar a un departamento incompatible en `frontend/src/features/search/AdFilters.tsx`
- [ ] T017 [US2] Sincronizar filtros con los parámetros de URL y reiniciar `page` a 1 al aplicar o limpiar criterios en `frontend/src/features/search/SearchPage.tsx`
- [ ] T018 [US2] Asegurar que los clientes frontend consultan los endpoints de búsqueda, departamentos y provincias según el contrato en `frontend/src/features/search/api.ts`

**Punto de control**: US2 puede validarse sobre resultados y URL, independientemente del estado vacío.

## Fase 5: Historia de usuario 3 — Entender cuando no hay coincidencias (Prioridad: P2)

**Objetivo**: explicar que una búsqueda filtrada no tiene coincidencias y permitir recuperar el
catálogo; una página fuera de rango debe permanecer vacía e informativa.

**Prueba independiente**: aplicar filtros sin resultados y confirmar el mensaje y la acción para
limpiarlos; solicitar una página superior al total y comprobar que no se muestran resultados ajenos
ni se produce un error.

### Pruebas de la historia

- [ ] T019 [P] [US3] Añadir o ajustar pruebas para resultados vacíos y páginas fuera de rango en `backend/tests/integration/test_public_ad_search.py`
- [ ] T020 [P] [US3] Añadir o ajustar pruebas de estado vacío y acción para limpiar filtros en `frontend/tests/unit/PublicSearch.test.tsx`

### Implementación de la historia

- [ ] T021 [US3] Mantener la respuesta HTTP 200 con `items` vacío y metadatos del total para páginas fuera de rango en `backend/app/ads/repository.py` y `backend/app/ads/service.py`
- [ ] T022 [US3] Presentar mensajes distintos para búsqueda filtrada sin coincidencias y catálogo vacío, con acción para limpiar filtros cuando corresponda en `frontend/src/features/search/SearchEmptyState.tsx`
- [ ] T023 [US3] Conectar el estado vacío y el restablecimiento de filtros a la página de resultados en `frontend/src/features/search/SearchPage.tsx` y `frontend/src/features/search/AdFilters.tsx`

**Punto de control**: US3 se puede validar por separado mediante búsqueda sin coincidencias y página fuera de rango.

## Fase 6: Pulido y validación transversal

**Propósito**: comprobar accesibilidad, diseño responsive y consistencia documental del flujo
completo.

- [ ] T024 [P] Verificar etiquetas, operación por teclado y ausencia de desbordamiento horizontal en `frontend/tests/e2e/visitor-flow.spec.ts`
- [ ] T025 Ejecutar y corregir las pruebas de búsqueda pública descritas en `specs/003-busqueda-publica/quickstart.md`
- [ ] T026 Actualizar el contrato de endpoints y parámetros si cambia el comportamiento implementado en `specs/003-busqueda-publica/contracts/public-search-api.md`

## Dependencias y orden de ejecución

### Dependencias entre fases

- **Preparación (Fase 1)**: no depende de otras fases.
- **Fundamentos (Fase 2)**: depende de preparación y bloquea el trabajo por historias.
- **US1 y US2 (Fases 3–4)**: ambas dependen de fundamentos; pueden abordarse en paralelo después
  del punto de control de Fase 2.
- **US3 (Fase 5)**: depende de fundamentos y del modelo de resultados establecido por US1; la
  presentación puede implementarse en paralelo con el backend de su historia.
- **Pulido (Fase 6)**: depende de las historias que se quieran entregar.

### Orden recomendado de historias

- **US1 (P1)**: puede comenzar tras Fase 2; no depende de otras historias. Es el alcance sugerido
  para MVP.
- **US2 (P1)**: puede comenzar tras Fase 2; integra los filtros con el listado de US1.
- **US3 (P2)**: requiere el estado de resultados de US1; es recomendable completarla después de
  US1 y puede desarrollarse en paralelo entre frontend y backend.

## Oportunidades de paralelismo

- T002 y T003 son verificaciones independientes de archivos distintos; T005 y T006 se pueden
  trabajar en paralelo por afectar pruebas distintas.
- En US2, T012 y T013 pueden avanzarse en paralelo; T014/T015 (backend) y T016/T018 (frontend)
  afectan archivos separados. T017 debe integrarse con la implementación de filtros.
- En US3, T019 y T020 son independientes; el backend T021 y la interfaz T022 pueden avanzar en
  paralelo. T023 integra la interfaz al completar ambos.
- T024 puede ejecutarse en paralelo con el trabajo documental T026 una vez estable el
  comportamiento.

## Ejemplo de ejecución paralela: US2

```text
Trabajar en paralelo:
- T012: pruebas de integración de filtros en backend/tests/integration/test_public_ad_search.py
- T013: pruebas de UI/URL en frontend/tests/unit/PublicSearch.test.tsx

Tras validar el contrato:
- Backend: T014 y T015
- Frontend: T016 y T018
- Integración URL: T017
```

## Estrategia de implementación

### MVP sugerido: solo US1

1. Completar preparación y fundamentos.
2. Completar US1: listado público, privacidad y paginación.
3. Validar independientemente el flujo anónimo y el resumen público.
4. Incorporar US2 y US3 como incrementos independientes.

### Entrega incremental

1. Fase 1 y 2: confirmar contexto y contrato común.
2. US1: entregar catálogo público y paginado.
3. US2: añadir filtros regionales/categoría conservando URL.
4. US3: completar recuperación ante resultados vacíos y páginas fuera de rango.
5. Ejecutar el pulido responsive/accesible y la validación de `quickstart.md`.
