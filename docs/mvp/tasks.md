---
description: "Tareas consolidadas del MVP de AnunciosYa"
---

# Tareas: MVP de AnunciosYa

**Entrada**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md) y
[contratos](contracts/README.md).

Las tareas completadas resumen entregas que ya existen en el repositorio. Los registros originales
conservan el desglose de trabajo y los resultados de su momento. Los comandos de validación
vigentes están en [quickstart.md](quickstart.md).

## Fase 1 — Preparación y fundamentos

- [x] T001 Preparar desarrollo local, scripts y aplicaciones separadas en `package.json`, `scripts/`, `frontend/` y `backend/`. Referencia: [tareas iniciales](referencias/mvp-inicial/tasks.md).
- [x] T002 Configurar migraciones, catálogos regionales, datos demo y base de pruebas en `backend/migrations/`, `backend/seed/` y `backend/tests/conftest.py`.

## Fase 2 — US1: Cuenta y sesión (P1)

- [x] T003 [US1] Mantener registro, validación de contraseña, sesión, cierre y Google opcional en `backend/app/auth/` y `frontend/src/features/auth/`; cobertura en `backend/tests/contract/test_auth_api.py` y `backend/tests/integration/test_google_auth.py`.

## Fase 3 — US2: Borradores y anuncios propios (P1)

- [x] T004 [US2] Crear borradores por pantallas y listar anuncios propios en `frontend/src/features/advertiser/AdForm.tsx`, `frontend/src/features/advertiser/MyAdsPage.tsx` y `backend/app/ads/service.py`; recorrido en `frontend/tests/e2e/advertiser-flow.spec.ts`.

## Fase 4 — US3: Búsqueda, detalle y contacto (P1)

- [x] T005 [US3] Combinar palabras clave, filtros y paginación en `backend/app/ads/public_router.py`, `backend/app/ads/repository.py` y `frontend/src/features/search/`; verificar en `backend/tests/integration/test_public_ad_search.py`.
- [x] T006 [US3] Mostrar detalle, contacto publicado y retorno a resultados en `frontend/src/features/ad-detail/`; cobertura de navegación y visibilidad en `frontend/tests/e2e/visitor-flow.spec.ts` y `backend/tests/integration/test_public_ad_detail_visibility.py`.

## Fase 5 — US4 y US5: Comprobantes y publicación (P1)

- [x] T007 [US4] Mostrar el QR ficticio y guardar comprobantes de prueba en `frontend/src/features/advertiser/PaymentReceiptPage.tsx` y `backend/app/ads/receipt_router.py`. Referencia: [tareas de HU-04.1](../../specs/004-pagos-publicacion/comprobantes/tasks.md).
- [x] T008 [US5] Restringir el panel, registrar decisiones y publicar al aprobar en `backend/app/ads/payment_review_router.py` y `frontend/src/features/payments/`. Validación local registrada en [HU-11](../../specs/010-validacion-pagos/quickstart.md).
- [x] T009 [US4] Mostrar el rechazo, permitir otro intento y mantener privada la evidencia en `backend/app/ads/receipt_router.py` y `frontend/src/features/advertiser/MyAdsPage.tsx`; cobertura en `backend/tests/integration/test_payment_receipts.py` y `frontend/tests/e2e/payment-review-flow.spec.ts`.

## Fase 6 — US6, US7 y US8: Vigencia, gestión y perfil (P2)

- [x] T010 [US6] Aplicar 360 horas y mostrar el resumen privado en `backend/app/ads/expiration.py`, `backend/app/ads/repository.py` y `frontend/src/features/advertiser/AdvertiserDashboardPage.tsx`. Referencia: [tareas de HU-07](../../specs/006-vencimiento-anuncios/tasks.md).
- [x] T011 [US7] Editar por versión, eliminar borradores elegibles y retirar publicaciones vigentes en `backend/app/ads/service.py` y `frontend/src/features/advertiser/`; cobertura de publicados en `frontend/tests/e2e/advertiser-published-management.spec.ts`.
- [x] T012 [US8] Gestionar los datos del perfil y los contactos separados del correo de acceso en `backend/app/auth/profile_router.py` y `frontend/src/features/advertiser/SavedContacts.tsx`; cobertura en `backend/tests/integration/test_saved_advertiser_contacts.py`.
- [x] T013 [US2] Permitir el precio opcional del anuncio en creación, edición y vistas públicas mediante `backend/migrations/versions/0020_ad_price.py`, `backend/app/ads/schemas.py` y `frontend/src/features/ads/AdPrice.tsx`.

## Pendiente — Piloto de cobro comercial

Esta fase queda fuera de la entrega funcional con QR ficticio. Sus tareas recogen lo pendiente de
[HU-11](../../specs/010-validacion-pagos/spec.md#supuestos-y-alcance).

- [ ] T014 [US4] Añadir configuración operativa del QR del titular, destinatario y aplicación compatible en `backend/app/core/config.py`, `backend/app/ads/receipt_router.py` y `frontend/src/features/advertiser/PaymentReceiptPage.tsx`. Sin configuración comercial válida, mostrar indisponibilidad y no solicitar pagos ni nuevos comprobantes en ese modo.
- [ ] T015 [US5] Validar la configuración de la cuenta revisora, unicidad de abonos y recorrido comercial de aprobación en `backend/tests/integration/test_payment_receipts.py` y `frontend/tests/e2e/payment-review-flow.spec.ts`; documentar el resultado y los pasos de habilitación en `docs/mvp/quickstart.md`.

## Dependencias y orden de ejecución

- T001–T002 preparan cuentas, catálogos y pruebas. US1 habilita los flujos privados; US3
  también se puede validar independientemente con los avisos demo.
- US4 requiere borradores de US2. US5 requiere un envío pendiente y una cuenta revisora distinta;
  la aprobación entrega el inicio de vigencia para US6. US7 usa borradores y publicaciones de
  prueba. US8 puede verificarse con una sola cuenta.
- T015 depende de T014 y de la configuración operativa del titular y de la cuenta revisora.
