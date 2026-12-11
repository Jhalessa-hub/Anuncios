---
description: "Tareas de verificación y cierre de HU-01 Roles y autenticación"
---

# Tareas: HU-01 Roles y autenticación

**Entrada:** [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contrato REST y web](contracts/auth.md) y
[guía de validación](quickstart.md).

**Organización:** `[ID] [P?] [US?] descripción y rutas desde la raíz`. `[P]` identifica
tareas que pueden ejecutarse en paralelo en las condiciones descritas abajo. Las casillas
indican trabajo por validar o ejecutar. Los componentes identificados en el repositorio
se reutilizan.

## Implementación existente

| Historia | Evidencia en el repositorio | Trabajo de esta lista |
| --- | --- | --- |
| US1 — Acceso al panel | [API de identidad](../../backend/app/auth/router.py), [guardas](../../frontend/src/app/guards.tsx) y [sesión web](../../frontend/src/features/auth/SessionContext.tsx). | Verificar el flujo existente y corregir la [brecha de cierre de sesión](plan.md#brecha-detectada-en-el-cierre-de-sesión). |
| US2 — Exploración pública | [API pública](../../backend/app/ads/public_router.py) y [recorrido anónimo](../../frontend/tests/e2e/visitor-flow.spec.ts). | Verificar acceso anónimo y visibilidad conforme al MVP vigente. |
| US3 — Registro inválido | [Esquemas](../../backend/app/auth/schemas.py), [servicio](../../backend/app/auth/service.py) y [formulario](../../frontend/src/features/auth/RegisterPage.tsx). | Verificar rechazo, ausencia de cuentas nuevas y mensajes corregibles. |

## Fase 1 — Preparación

- [ ] T001 Preparar el entorno descrito en `README.md` y `specs/001-roles-autenticacion/quickstart.md`; confirmar que el frontend y la API usan el mismo host y que el catálogo tiene datos demo. Verificar que `backend/tests/conftest.py` y `backend/scripts/reset-e2e-database.ps1` apuntan a una base dedicada con sufijo `_test`.

## Fase 2 — Fundamentos compartidos

- [ ] T002 Verificar la identidad persistida en `backend/app/auth/models.py` y las migraciones `backend/migrations/versions/0001_foundation.py` y `backend/migrations/versions/0014_google_sign_in.py`. Comprobar las reglas del modelo existente:
  - `id`: «UUID, clave primaria y referencia de propiedad.»
  - `email`: «Correo válido, normalizado a minúsculas y único; hasta 320 caracteres en almacenamiento.»
  - `password_hash`: «Hash no reversible. Obligatorio al registrar por correo y contraseña; puede faltar en una cuenta creada exclusivamente con Google.»
  - `google_subject`: «Identidad opcional existente, única. Una cuenta debe tener al menos un método de acceso.»
  - `created_at`, `updated_at`: «Fechas persistidas con zona horaria.»
- [ ] T003 Verificar las invariantes de sesión en `backend/app/auth/models.py`, `backend/app/auth/service.py` y `backend/app/core/config.py`:
  - `id`: «UUID, clave primaria.»
  - `advertiser_id`: «Referencia obligatoria a `advertisers.id`; una cuenta puede tener varias sesiones.»
  - `token_hash`: «Único. Se deriva del token aleatorio; la base no guarda el token entregado como cookie.»
  - `created_at`, `expires_at`: «Inicio y fin con zona horaria. Duración de configuración: 168 horas por defecto.»
  - `revoked_at`: «Vacío mientras no se revoque; el cierre registra la revocación.»

## Fase 3 — US1: Acceso del anunciante a su panel (P1)

**Objetivo:** Que el anunciante pueda registrarse, entrar al panel e invalidar su sesión al salir (FR-001, FR-004–FR-006 y FR-009–FR-011).

**Prueba independiente:** Registrar una cuenta sin abrir sesión, iniciar sesión, abrir el panel y cerrar sesión. Tras recargar o volver a la ruta privada se debe pedir login. Con un rechazo del cierre, debe aparecer un error y debe ser posible reintentar. Una cuenta inexistente y una contraseña incorrecta deben producir el mismo mensaje de login.

- [ ] T004 [P] [US1] Añadir a `frontend/tests/unit/App.auth.test.tsx` una regresión que reproduzca un rechazo de `POST /api/v1/auth/logout` y compruebe que no hay confirmación falsa, que se anuncia el error y que un reintento exitoso conduce al catálogo. Reproducir el fallo antes de T006.
- [ ] T005 [P] [US1] Ampliar `frontend/tests/e2e/advertiser-flow.spec.ts` para que un cierre exitoso vaya al catálogo y, después de recargar e intentar abrir `/anunciante/panel`, solicite nuevamente el inicio de sesión.
- [ ] T006 [US1] Corregir `frontend/src/features/auth/SessionContext.tsx` y `frontend/src/features/auth/LogoutPage.tsx`: limpiar el estado y redirigir solo tras el `204` o cuando la API confirme que la sesión ya no es válida (`401`); ante rechazo de CSRF o error de red, mostrar un mensaje accesible y permitir reintentar sin confirmar el cierre. Conservar el contrato de `backend/app/auth/router.py` y ejecutar la regresión de T004.
- [ ] T007 [US1] Ejecutar `backend/tests/contract/test_auth_api.py` y `backend/tests/integration/test_auth_persistence.py` para comprobar alta `201` sin sesión, login `200`, credenciales inválidas uniformes, sesión expirada o revocada rechazada en `GET /api/v1/auth/me` y revocación por `POST /api/v1/auth/logout` con CSRF. Ejecutar los casos de listado ajeno y acceso anónimo en `backend/tests/integration/test_advertiser_ads.py` para verificar propiedad y permisos.

## Fase 4 — US2: Exploración pública sin registro (P1)

**Objetivo:** Que cualquiera pueda abrir el catálogo y el detalle de anuncios públicos sin cuenta, sin exponer borradores ni datos privados (FR-007–FR-010).

**Prueba independiente:** Desde una ventana sin sesión, abrir `/anuncios` y el detalle de un demo y de una publicación vigente de cuenta. Un borrador y un ID válido inexistente deben verse como no disponibles. La visita no debe habilitar el panel privado.

- [ ] T008 [US2] Ejecutar `backend/tests/integration/test_public_ad_search.py` y `backend/tests/contract/test_public_ad_detail_api.py` para comprobar que `GET /api/v1/ads` y el detalle admiten anónimos, incluyen publicaciones vigentes según los datos de prueba y excluyen borradores. Confirmar el mismo `404` para un borrador y un ID válido inexistente. Aplicar SC-005 a anuncios ya publicados conforme al MVP.
- [ ] T009 [P] [US2] Ejecutar `frontend/tests/unit/PublicSearch.test.tsx` y `frontend/tests/unit/PublicAdDetail.test.tsx` para comprobar que los visitantes pueden navegar y que el detalle no muestra datos privados cuando falla la carga.

## Fase 5 — US3: Registro rechazado ante datos inválidos (P2)

**Objetivo:** Rechazar datos incompletos, inválidos o duplicados, e indicar cómo corregirlos (FR-002 y FR-003).

**Prueba independiente:** Enviar un alta sin campos requeridos, con correo inválido, con contraseña que incumple la política y con correo duplicado. La API debe rechazar cada alta, la cuenta previa debe seguir intacta y el formulario debe ofrecer mensajes comprensibles.

- [ ] T010 [US3] Reutilizar los casos de registro de `backend/tests/contract/test_auth_api.py` y completar la comprobación de entradas según `specs/001-roles-autenticacion/quickstart.md`. Confirmar en `/api/v1/auth/register` el `422` con campos para datos incompletos o inválidos, el `409` para duplicado y que se conserva una sola cuenta para el correo normalizado. Contrastar en `backend/app/auth/schemas.py` la política de 8–128 caracteres con al menos una letra y un dígito decimal.
- [ ] T011 [P] [US3] Validar en `frontend/src/features/auth/RegisterPage.tsx` y `frontend/src/features/auth/auth-error.ts` los mensajes por campo o de duplicado, y que los errores no redirigen a login como si se hubiera creado la cuenta. Usar el recorrido de registro inválido de `specs/001-roles-autenticacion/quickstart.md` y conservar la ayuda de contraseña.

## Fase 6 — Validación final

- [ ] T012 Ejecutar los recorridos de `frontend/tests/e2e/advertiser-flow.spec.ts` y `frontend/tests/e2e/visitor-flow.spec.ts` en escritorio, tableta y móvil; validar con teclado, etiquetas, foco y ausencia de desbordamiento. Registrar en `specs/001-roles-autenticacion/quickstart.md` los resultados, tiempos de registro (<2 min) y acceso al panel (<1 min), y cualquier comprobación que no se haya podido ejecutar.

## Dependencias y ejecución paralela

```text
Preparación (T001) → Fundamentos (T002 → T003)
                     ├─ US1: T004 + T005 → T006 → T007
                     ├─ US2: T008 + T009
                     └─ US3: T010 + T011
Las tres historias → Validación final (T012)
```

- **US1:** T004 y T005 tocan archivos de pruebas distintos. T006 espera a que se haya
  añadido la regresión; T007 verifica que el cierre y los permisos siguen cumpliendo el contrato.
- **US2:** T009 puede correr junto con T008 porque Vitest no usa la base de PostgreSQL.
  La visibilidad se prueba con fixtures y no depende del registro ni de un pago.
- **US3:** T011 puede ejecutarse junto con T010 usando el entorno de desarrollo para el
  formulario y la base de pruebas para la API. US3 reutiliza el registro existente y no
  depende de la corrección del cierre.
- Ejecutar en serie los comandos que reinicializan la misma base `_test`, incluido
  Playwright. Los recorridos manuales en el entorno de desarrollo son independientes.

## Estrategia de implementación

1. **MVP:** completar preparación y fundamentos, corregir el cierre y validar US1 con el
   ciclo alta → acceso → cierre → reapertura del panel. El catálogo existente permanece público.
2. **Validación incremental:** comprobar US2 desde una sesión anónima y luego US3 con
   datos inválidos; aprovechar las pruebas y componentes existentes.
3. **Cierre:** ejecutar T012 y registrar la evidencia de aceptación.
