# Guía de validación: HU-01 Roles y autenticación

## Preparación

Desde la raíz, ejecutar `npm run dev` con los
[requisitos locales](../../README.md#requisitos-locales). Abrir `http://127.0.0.1:5173`
en dos perfiles de navegador o en una ventana normal y otra privada. Usar correos de prueba
distintos y mantener el mismo host para la aplicación y su API. Google no es necesario.

## Recorridos manuales

1. **Registro y acceso (US1, SC-001 y SC-002):** desde `/registro`, completar un alta
   válida y comprobar que se ofrece iniciar sesión, sin entrar automáticamente al panel.
   Medir el alta frente al objetivo de dos minutos y el login hasta el panel frente al
   objetivo de un minuto. Probar un correo inexistente y una clave incorrecta de una
   cuenta real de prueba: el mensaje de login debe ser el mismo.
2. **Datos inválidos (US3):** probar un campo ausente, un correo mal formado y una
   contraseña que no cumple. Deben señalarse los campos y no debe crearse una cuenta.
   Repetir el registro de un correo existente y comprobar que no crea una segunda cuenta.
3. **Sesión y permisos (US1, SC-003):** abrir el panel desde la ventana anónima y verificar
   que pide iniciar sesión. Cerrar una sesión válida y volver a abrir el panel tras recargar:
   debe pedir login. En una prueba controlada de frontend, simular un error de la API de
   cierre. El resultado objetivo es mostrar el error y permitir reintentar; el
   [plan registra la brecha actual](plan.md#brecha-detectada-en-el-cierre-de-sesión).
4. **Catálogo (US2, SC-004 y SC-005):** sin sesión, abrir el listado y el detalle de un
   anuncio demo y una publicación vigente de una cuenta preparada como fixture. Un borrador
   de una cuenta no debe aparecer en el listado y debe verse como no disponible desde un
   enlace directo. Para permisos privados, comprobar con dos anunciantes de prueba que
   cada uno gestiona solo sus avisos.
5. **Accesibilidad (FR-012):** recorrer registro, login, panel y catálogo con teclado en
   móvil, tableta y escritorio. Verificar etiquetas, foco visible, mensajes de validación
   y ausencia de desplazamiento horizontal en los recorridos principales.

## Pruebas automatizadas

Configurar `ANUNCIOSYA_TEST_DATABASE_URL` para una base dedicada cuyo nombre termine en
`_test`. Las suites de integración y E2E reinicializan sus datos; usar una base de pruebas
sin datos que se necesiten conservar.

Desde `backend/`:

```powershell
uv run pytest -q tests/contract/test_auth_api.py tests/integration/test_auth_persistence.py tests/contract/test_public_ad_detail_api.py
```

Desde `frontend/`:

```powershell
npm test -- tests/unit/App.auth.test.tsx tests/unit/api-client.test.ts
npx playwright install chromium
npm run test:e2e -- tests/e2e/advertiser-flow.spec.ts tests/e2e/visitor-flow.spec.ts
```

Las pruebas existentes cubren alta, duplicados, rechazo de credenciales, expiración,
revocación y catálogo público. El rechazo de cierre en la UI y la reapertura del panel
tras un cierre real requieren la cobertura de regresión indicada en el plan. Consultar
el [contrato](contracts/auth.md) para interpretar las respuestas esperadas.
