# Plan de implementación: HU-02 Creación de anuncios

**Feature:** `002-creacion-anuncios` | **Rama de trabajo:** `actualizacion-mvp` | **Fecha:** 2026-12-11
**Entrada:** [HU-02](spec.md), [HU-02.1](../../docs/mvp/referencias/backlog/spec.md#hu-021--creación-por-pantallas-y-guardado-manual-del-anuncio),
[constitución](../../.specify/memory/constitution.md) y [MVP vigente](../../docs/mvp/spec.md).

## Resumen

Un anunciante autenticado prepara un anuncio por pantallas y lo guarda como borrador privado.
«Mis anuncios» le permite consultar sus avisos y su estado. Se reutilizan el formulario, los
catálogos, los contactos guardados y la API existente. La aprobación posterior del comprobante
pertenece a [HU-11](../010-validacion-pagos/spec.md).

## Contexto técnico

| Área | Enfoque |
| --- | --- |
| Lenguajes | Python 3.12 o superior y TypeScript con Node.js 22 o superior. |
| Dependencias | FastAPI, Pydantic, SQLAlchemy y Alembic; React, Vite, React Router y Tailwind CSS. |
| Persistencia | PostgreSQL almacena anuncios, propietarios y ubicaciones. Cada anuncio conserva su propia copia del contacto elegido. |
| Pruebas | Pytest para esquemas, persistencia y separación por propietario; Vitest para formulario y listado; Playwright y axe para el recorrido y la accesibilidad. |
| Plataforma | Aplicación web operable en móvil, tableta y escritorio; entorno local según [README](../../README.md#requisitos-locales). |
| Arquitectura | Frontend y API REST separados, con los módulos existentes de anuncios, identidad, ubicaciones y perfil. |
| Objetivos | Guardar un anuncio válido en menos de cinco minutos (SC-001) y recuperar el borrador desde el listado privado (SC-005). |
| Restricciones | Mutación con sesión y CSRF; propietario derivado de la sesión; validación completa en servidor y guardado explícito. |
| Alcance | Creación y lectura privada, con verificación de visibilidad pública. Pagos, edición, retiro y cálculo de vigencia están descritos en otras HU. |

## Revisión de la constitución

| Principio | Revisión antes de diseñar | Confirmación en el diseño |
| --- | --- | --- |
| I. Calidad y valor | Conservar los objetivos de ambas historias de HU-02. | Recorrido de guardado, validación, confirmación y consulta por el dueño. |
| II. Seguridad y privacidad | El servidor decide identidad, permisos y estado. | El contrato registra sesión, CSRF, aislamiento por propietario y ausencia del borrador en el catálogo. |
| III. Arquitectura modular | Frontend y API con responsabilidades separadas. | Reutilizar `AdForm`, `MyAdsPage`, esquemas, servicio y repositorios. |
| IV. Cambios probados | Cubrir fallos de campos, autorización y persistencia. | Pruebas existentes y regresión de navegación entre páginas con más avisos que el límite de una página. |
| V. Accesibilidad | Poder avanzar, corregir y consultar con teclado en los tres tamaños. | La guía verifica foco, etiquetas, mensajes y ausencia de desplazamiento horizontal. |

**Interpretación de FR-009, FR-011 y SC-002:** Los escenarios de publicación inmediata
de HU-02 corresponden al Release 1 original. La constitución exige que guardar produzca un
`DRAFT` privado. La comprobación actual de SC-002 es que ningún borrador aparezca en
resultados ni detalle; FR-011 se verifica con anuncios elegibles que ya se publicaron.

**Resultado posdiseño:** La propuesta respeta ese alcance y no necesita una excepción ni
migraciones nuevas. La conformidad de la aplicación se verifica con la guía y queda
condicionada a la navegación del listado descrita abajo.

## Estructura del proyecto

```text
specs/002-creacion-anuncios/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ads.md
└── checklists/
```

| Área | Rutas |
| --- | --- |
| Formulario, contactos y listado | [`frontend/src/features/advertiser/`](../../frontend/src/features/advertiser/) |
| Guardas y navegación | [`frontend/src/app/`](../../frontend/src/app/) |
| API, validación y persistencia de avisos | [`backend/app/ads/`](../../backend/app/ads/) |
| Catálogos e identidad | [`backend/app/locations/`](../../backend/app/locations/) y [`backend/app/auth/`](../../backend/app/auth/) |
| Verificación | [`backend/tests/`](../../backend/tests/) y [`frontend/tests/`](../../frontend/tests/) |

## Diseño y secuencia de validación

1. **US1 — Preparar el anuncio (FR-001–FR-008).** Usar identidad de
   [HU-01](../001-roles-autenticacion/spec.md) y la ruta privada de creación. «Continuar»
   valida la pantalla actual y «Atrás» conserva datos. Reutilizar las siete categorías y
   cargar provincias por departamento. Copiar el contacto seleccionado según
   [HU-10.1](../009-perfil-contactos/spec.md#hu-101--contactos-guardados-para-anuncios).
2. **US1 — Guardar y verificar privacidad (FR-008–FR-009, FR-011–FR-012).** Enviar al
   servidor solo el contenido editable y validar formato, ubicación y contacto. Persistir
   el borrador con el dueño autenticado en una transacción. Mostrar éxito solo tras el
   `201`; asociar los errores a campos y comprobar que el borrador queda fuera del catálogo.
3. **US2 — Consultar avisos propios (FR-010, FR-012).** Consultar por propietario, mostrar
   título, categoría, ubicación y estado, y distinguir carga, fallo y listado vacío.
   Separar las cuentas de prueba y rechazar accesos privados sin sesión o con un ID ajeno.
4. **Validar accesibilidad (FR-013).** Verificar el formulario y el listado en móvil,
   tableta y escritorio, con foco visible y controles operables por teclado.

### Brecha detectada en Mis anuncios

La API devuelve `page`, `page_size`, `total_pages` y `total_items`. El cliente ya acepta
un número de página en [`api.ts`](../../frontend/src/features/advertiser/api.ts), pero
[`MyAdsPage.tsx`](../../frontend/src/features/advertiser/MyAdsPage.tsx) carga la primera
y no ofrece controles para avanzar. El diseño contempla consumir las páginas existentes
con controles accesibles según `total_pages`, conservando el orden y la separación por
propietario. Verificar con una cuenta que tenga más de una página y otra con anuncios propios.
Esta comprobación cubre la consulta de todos los avisos de la cuenta según FR-010 y SC-005.

**Artefactos:** [investigación](research.md), [modelo de datos](data-model.md),
[contrato REST y web](contracts/ads.md) y [guía de validación](quickstart.md).
