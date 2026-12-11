# Validación rápida: HU-03 Búsqueda pública

## Requisitos previos

- Windows, Node.js 22 o superior, Python 3.12 o superior y `uv`.
- Desde un checkout nuevo, `npm run dev` en la raíz prepara PostgreSQL local, las bases de
  desarrollo/prueba, variables locales, migraciones y datos demo según `README.md`.
- No copiar credenciales ni secretos a la documentación o al repositorio.

## Flujo manual

1. Desde la raíz, ejecutar:

   ```powershell
   npm run dev
   ```

2. Abrir la URL local que informa Vite y navegar a `/anuncios` sin iniciar sesión.
3. Confirmar que el catálogo carga, elegir departamento, provincia y categoría, y aplicar los
   filtros. Cada resultado debe corresponder a todos los criterios.
4. Avanzar/retroceder páginas y confirmar que la URL conserva los filtros. Cambiar un filtro debe
   reiniciar la página a 1.
5. Aplicar filtros sin coincidencias: debe aparecer un estado vacío y una acción para limpiar.
6. Abrir un anuncio, volver al listado y comprobar que borradores, retirados y vencidos no aparecen
   ni en listado ni en detalle.

## Pruebas automatizadas

Desde `backend/`:

```powershell
uv run pytest tests/integration/test_public_ad_search.py tests/integration/test_public_ads.py tests/integration/test_public_ad_detail_visibility.py
```

Esperado: integración con PostgreSQL satisfactoria, incluyendo combinación de filtros, validación
geográfica, límites/paginación, exclusión de anuncios no visibles y respuestas vacías.

Desde `frontend/`:

```powershell
npm test -- tests/unit/PublicSearch.test.tsx
npm run test:e2e -- tests/e2e/visitor-flow.spec.ts
```

Esperado: pruebas unitarias de filtros, URL, paginación, teclado y estado vacío; y flujo E2E de
visitante en los viewports configurados (escritorio, móvil y tableta), sin problemas de
accesibilidad ni desbordamiento horizontal.

## Contratos de referencia

- [API de búsqueda y catálogo](contracts/public-search-api.md)
- [Entidades y proyecciones](data-model.md)
