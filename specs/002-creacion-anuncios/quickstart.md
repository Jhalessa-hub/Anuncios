# Guía de validación: HU-02 Creación de anuncios

## Preparación

Desde la raíz, ejecutar `npm run dev` con los
[requisitos locales](../../README.md#requisitos-locales). Abrir `http://127.0.0.1:5173`.
Usar dos cuentas de anunciante de prueba, A y B, y una ventana anónima. Preparar los
catálogos con el entorno local y usar anuncios sin datos personales reales.

## Recorridos manuales

1. **US1 — Creación por pantallas (SC-001):** con la cuenta A, abrir
   `/anunciante/anuncios/nuevo`. Completar «Información principal», «Ubicación» y
   «Datos de contacto», una pantalla a la vez, sin un indicador numérico de pasos. Volver con
   «Atrás» y comprobar que se conservan los datos. Si hay un solo contacto guardado, queda
   seleccionado; si hay varios, elegir el que debe copiarse al anuncio.
2. **Guardado explícito (SC-001, SC-002 y SC-005):** abandonar un formulario sin guardar y
   comprobar que no aparece ningún aviso nuevo. Volver a crearlo y medir el recorrido hasta
   «Guardar borrador» (objetivo: menos de cinco minutos). Debe aparecer una confirmación y una
   tarjeta privada con título, categoría, ubicación y estado de borrador. En la ventana
   anónima, el borrador no aparece en búsqueda y su enlace público no está disponible.
3. **Rechazo de datos inválidos (SC-004):** intentar avanzar sin título o descripción
   suficientes, sin categoría o con importe inválido. Cambiar de departamento y comprobar que
   se limpia la provincia. La API rechaza una provincia de otro departamento, valores
   obligatorios ausentes y un contacto sin medios válidos. Debe señalar el campo afectado,
   sin crear un anuncio ni mostrar confirmación de éxito.
4. **US2 — Listado privado (SC-003 y SC-005):** abrir «Mis anuncios» en A, B y la ventana
   anónima. A y B solo ven sus propios avisos; sin sesión se pide iniciar sesión. Probar con
   una cuenta sin avisos y comprobar el estado vacío. Con datos de prueba que superen una
   página, verificar que la API devuelve páginas distintas y que es posible llegar a los
   avisos anteriores desde «Mis anuncios» una vez resuelta
   [la brecha del listado](plan.md#brecha-detectada-en-mis-anuncios).
5. **Accesibilidad (FR-013):** recorrer el formulario y el listado con teclado en móvil,
   tableta y escritorio. Confirmar etiquetas, foco visible al cambiar pantalla, mensajes
   accesibles y ausencia de desbordamiento horizontal.

Para comprobar una publicación vigente en el catálogo, usar una publicación de prueba ya
aprobada según [HU-11](../010-validacion-pagos/quickstart.md) o un fixture equivalente.
El guardado en HU-02 por sí solo no la hace visible.

## Pruebas automatizadas existentes

La base configurada con `ANUNCIOSYA_TEST_DATABASE_URL` debe ser una base dedicada con
sufijo `_test`. Las suites de integración y navegador reinicializan sus datos.

Desde `backend/`:

```powershell
uv run pytest -q tests/unit/test_ad_schemas.py tests/integration/test_advertiser_ads.py tests/contract/test_public_ad_detail_api.py
```

Desde `frontend/`:

```powershell
npm test -- tests/unit/AdvertiserAds.test.tsx
npx playwright install chromium
npm run test:e2e -- tests/e2e/advertiser-flow.spec.ts
```

Los casos existentes revisan validación, propiedad, creación del borrador, transición entre
pantallas y listado. La navegación a páginas adicionales requiere la regresión descrita
en el plan. Consultar el [contrato](contracts/ads.md) para interpretar las respuestas de la API.
