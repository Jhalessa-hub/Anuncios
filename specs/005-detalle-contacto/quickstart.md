# Validación rápida: HU-06 Detalles y contacto

## Requisitos previos

- Windows, Node.js 22 o superior, Python 3.12 o superior y `uv`.
- Desde la raíz, `npm run dev` prepara el entorno local, PostgreSQL, migraciones y datos demo según
  `README.md`. No agregar credenciales o secretos a los documentos.
- Para E2E, usar únicamente la base de datos de prueba `_test`; el comando de preparación resetea
  esa base de pruebas.

## Flujo manual

1. Desde la raíz, iniciar el entorno:

   ```powershell
   npm run dev
   ```

2. Abrir `http://127.0.0.1:5173/anuncios` como visitante anónimo y abrir una tarjeta.
3. Confirmar que el detalle muestra título, descripción, categoría, ubicación y precio solo si
   está disponible.
4. Comprobar que aparece el nombre y únicamente los medios de contacto publicados para ese anuncio.
   No deben aparecer datos generales privados del perfil ni campos vacíos.
5. Regresar y confirmar que se conservan los filtros y la página; abrir después una URL de detalle
   directamente y comprobar que ofrece retorno al catálogo.
6. Solicitar un UUID válido inexistente y uno correspondiente a un borrador: ambos deben mostrar
   “Anuncio no disponible” sin descripción ni contacto.
7. Comprobar que una publicación vencida tampoco está disponible en el detalle. Un ID malformado
   puede devolver error de validación `422`.

## Pruebas automatizadas

Desde `backend/`:

```powershell
uv run pytest tests/contract/test_public_ad_detail_api.py tests/integration/test_public_ad_detail_visibility.py tests/integration/test_public_ads.py
```

Esperado: contrato anónimo, DTO sin datos privados, canales opcionales, UUID no disponible,
exclusión de borradores/retirados y vencimiento.

Desde `frontend/`:

```powershell
npm test -- tests/unit/PublicAdDetail.test.tsx
npm run test:e2e -- tests/e2e/visitor-flow.spec.ts
```

Esperado: estados de carga, 404, contacto opcional, retorno con contexto y recorrido de visitante.
Playwright valida viewports de escritorio, móvil y tableta, incluyendo controles de accesibilidad y
desbordamiento horizontal.

## Referencias

- [Contrato API](contracts/public-ad-detail-api.md)
- [Modelo y privacidad](data-model.md)
