# Plan de implementación: HU-01 Roles y autenticación

**Feature:** `001-roles-autenticacion` | **Rama de trabajo:** `actualizacion-mvp` | **Fecha:** 2026-12-11
**Entrada:** [Especificación HU-01](spec.md), [constitución](../../.specify/memory/constitution.md) y [alcance vigente del MVP](../../docs/mvp/spec.md).

## Resumen

Documentar cómo el repositorio cumple las tres historias de HU-01: acceso del anunciante,
exploración pública sin cuenta y registro con validación. Reutilizar el módulo de identidad
y sesiones, las guardas de navegación y el catálogo público existentes. El plan cubre el
acceso por correo y contraseña; Google opcional y la ayuda de contraseña de HU-01.1 se
mantienen como comportamiento existente.

## Contexto técnico

| Área | Enfoque |
| --- | --- |
| Lenguajes | Python 3.12 o superior y TypeScript con Node.js 22 o superior. |
| Dependencias | FastAPI, Pydantic, SQLAlchemy, Alembic y `pwdlib` con Argon2; React, Vite, React Router y Tailwind CSS. |
| Persistencia | PostgreSQL para anunciantes y sesiones. El visitante anónimo no necesita una cuenta ni un registro de sesión. |
| Pruebas | Pytest para validación, contratos y persistencia; Vitest para formularios y sesión; Playwright y axe para recorridos y accesibilidad. |
| Plataforma | Navegadores en móvil, tableta y escritorio. Desarrollo local con el entorno documentado en el [README](../../README.md#requisitos-locales). |
| Tipo de proyecto | Aplicación web con frontend y backend separados, conectados por la API REST existente. |
| Objetivos | Registro válido en menos de dos minutos y acceso al panel en menos de un minuto (SC-001 y SC-002). El resto se verifica por aceptación funcional. |
| Restricciones | Validación en servidor, sesión revocable, mutaciones privadas con CSRF, acceso público sin registro y permisos comprobados en cada operación privada. |
| Alcance | Registro, login, sesión, logout y límites de acceso al panel y al catálogo. Quedan fuera recuperación de contraseña, verificación de correo, MFA y cambios de publicación. |

## Revisión de la constitución

| Principio | Revisión antes de diseñar | Confirmación en el diseño |
| --- | --- | --- |
| I. Calidad y valor | Las historias de HU-01 definen los resultados. | La guía de validación vincula recorridos con criterios SC-001 a SC-005. |
| II. Seguridad y privacidad | Acceso público sin cuenta; propiedad y permisos en privado. | Sesiones opacas, contraseñas hasheadas, revocación, CSRF y separación de respuestas públicas y privadas. |
| III. Arquitectura modular | Frontend y backend separados. | El contrato REST conserva la API y los módulos existentes. |
| IV. Cambios probados | Verificar rutas exitosas, fallos y rechazo de acceso. | Pruebas de contrato, formularios, recorridos y persistencia en PostgreSQL. |
| V. Accesibilidad | Registro, login, panel y catálogo deben funcionar con teclado y en tres tamaños de pantalla. | La guía incluye revisión de teclado, foco, etiquetas y ausencia de desbordamiento. |

**Límite de publicación:** La mención de publicación inmediata en los casos límite, la
entidad «Anuncio» y SC-005 de HU-01 es histórica. Según la constitución y el MVP actual,
un anuncio nuevo es un borrador; la aprobación de
[HU-11](../010-validacion-pagos/spec.md) lo publica. La comprobación vigente de SC-005
consiste en verificar que una publicación válida y vigente de una cuenta aparece en el
catálogo y detalle. El guardado como borrador se verifica como caso negativo.

**Resultado:** El diseño respeta la constitución pre y posdiseño con el alcance anterior.
La conformidad de la aplicación queda sujeta a la validación y al cierre de la brecha de logout
descrita abajo. No hay excepciones de gobernanza ni migraciones nuevas previstas.

## Estructura del proyecto

```text
specs/001-roles-autenticacion/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── auth.md
└── checklists/
```

| Área | Rutas |
| --- | --- |
| Identidad, credenciales y sesiones | [`backend/app/auth/`](../../backend/app/auth/) |
| Flujo web y rutas protegidas | [`frontend/src/features/auth/`](../../frontend/src/features/auth/) y [`frontend/src/app/`](../../frontend/src/app/) |
| Consultas públicas y propiedad | [`backend/app/ads/`](../../backend/app/ads/) |
| Persistencia | [`backend/migrations/`](../../backend/migrations/) |
| Verificación | [`backend/tests/`](../../backend/tests/) y [`frontend/tests/`](../../frontend/tests/) |

## Diseño y orden de validación

1. **Registro (US1 y US3; FR-001–FR-003).** Validar el correo y la contraseña en el servidor,
   normalizar el correo y conservar la unicidad en PostgreSQL. El registro exitoso confirma
   el alta, sin abrir una sesión. Mostrar errores corregibles y tratar el correo duplicado
   sin crear otra cuenta.
2. **Sesión y permisos (US1; FR-004–FR-006, FR-009–FR-011).** Mantener respuesta uniforme
   para credenciales incorrectas, consulta de sesión y cierre con revocación. El servidor
   controla identidad, permisos y propietario. Las guardas de la interfaz conducen al login
   cuando la sesión no es válida. Corregir en una implementación posterior el caso en que
   el cliente aparenta cerrar la sesión después de un rechazo o un fallo de red.
3. **Exploración pública (US2; FR-007–FR-008).** Validar listado y detalle con datos demo
   y de anunciantes publicados. No exponer borradores ni datos privados, y no exigir login
   para navegar.
4. **Verificación transversal (FR-012).** Revisar recorridos en móvil, tableta y escritorio,
   además de teclado, foco, etiquetas y mensajes de error. Usar fixtures de prueba para
   rechazo de acceso y propiedad.

### Brecha detectada en el cierre de sesión

La API revoca la sesión al responder `204`, pero la interfaz limpia su estado y redirige
también cuando la solicitud falla. Una recarga puede volver a reconocer la sesión que sigue
activa. Para cumplir FR-005, confirmar el cierre solo si la API lo completa o confirma que
ya no hay una sesión válida. Ante un fallo sin confirmación, mostrar el error y permitir
reintentar. La verificación del defecto debe cubrir cierre exitoso, reapertura del panel
después de recargar y cierre rechazado sin confirmación falsa.

**Artefactos:** [investigación](research.md), [modelo de datos](data-model.md),
[contrato REST y web](contracts/auth.md) y [guía de validación](quickstart.md).
