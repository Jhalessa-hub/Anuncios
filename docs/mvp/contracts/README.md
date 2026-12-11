# Contrato REST: MVP de AnunciosYa

La API se sirve bajo `/api/v1`. El esquema servido por FastAPI (`/openapi.json`, con interfaz
interactiva en `/docs`) describe los campos, errores y respuestas vigentes. El
[enrutador principal](../../../backend/app/api/v1/router.py) registra los módulos.
Las mutaciones autenticadas requieren el encabezado CSRF.

| Rutas bajo `/api/v1` | Acceso | Contrato o implementación |
| --- | --- | --- |
| `GET /ads`, `GET /ads/{ad_id}`, `GET /locations/departments` y `GET /locations/departments/{department_id}/provinces` | Público | [Anuncios](../../../backend/app/ads/public_router.py), [ubicaciones](../../../backend/app/locations/router.py) |
| `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`; acceso por `/auth/google` cuando se configura | Según operación | [Sesión](../../../backend/app/auth/router.py), [Google](../../../backend/app/auth/google_router.py) |
| `GET/POST /advertiser/ads`, `GET/PUT/DELETE /advertiser/ads/{ad_id}`, `POST /advertiser/ads/{ad_id}/withdraw`, `GET /advertiser/ads/expiration-summary` | Anunciante, solo recursos propios | [Anuncios privados](../../../backend/app/ads/router.py) |
| `GET/POST /advertiser/ads/{ad_id}/payment-receipt`, `GET /advertiser/ads/{ad_id}/payment-receipt/image` | Propietario | [Contrato de comprobantes y revisión](../../../specs/010-validacion-pagos/contracts/manual-payments.md) |
| `GET /payment-reviews`, `GET /payment-reviews/{receipt_id}`, `GET /payment-reviews/{receipt_id}/receipt`, `POST /payment-reviews/{receipt_id}/decision` | Revisor autorizado; sin decisión sobre anuncio propio | [Contrato de comprobantes y revisión](../../../specs/010-validacion-pagos/contracts/manual-payments.md) |
| `GET/PUT/PATCH /advertiser/profile`, `GET/POST /advertiser/profile/contacts`, `DELETE /advertiser/profile/contacts/{contact_id}` | Anunciante, solo perfil y contactos propios | [Perfil](../../../backend/app/auth/profile_router.py) |

Los contratos originales de [simulación](../../../specs/004-pagos-publicacion/contracts/advertiser-payment-simulation.openapi.yaml),
[vencimiento](../../../specs/006-vencimiento-anuncios/contracts/advertiser-ad-expiration.openapi.yaml),
[edición](../../../specs/007-edicion-anuncios/contracts/advertiser-ad-update.openapi.yaml),
[borrado](../../../specs/008-eliminacion-retiro/contracts/advertiser-ad-delete.openapi.yaml) y
[perfil](../../../specs/009-perfil-contactos/contracts/advertiser-profile.openapi.yaml)
documentan sus respectivos incrementos. Ante diferencias, consultar el esquema servido.
