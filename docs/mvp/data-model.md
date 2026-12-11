# Modelo de datos: MVP de AnunciosYa

| Entidad | Persistencia y relaciones |
| --- | --- |
| Cuenta y sesión | `advertisers` conserva identidad y perfil; `sessions` asocia a la cuenta una credencial opaca persistida como hash. Los revisores son cuentas autorizadas mediante configuración operativa. |
| Contacto guardado | `advertiser_contacts` pertenece a una cuenta. Un aviso copia el nombre y los medios elegidos separados del correo de autenticación y de los cambios posteriores en la agenda. |
| Departamento y provincia | `departments` y `provinces`; la provincia pertenece a un departamento y puede tener una ciudad de referencia. |
| Anuncio | `ads` guarda procedencia `DEMO` o `ADVERTISER`, propietario si aplica, categoría, ubicación, contenido, contacto y precio opcional en PEN. Conserva `updated_at`, `published_at`, `expires_at` y `withdrawn_at` según corresponda. |
| Comprobante y decisión | `payment_receipts` vincula un intento con el anuncio y propietario, importe PEN, referencia, versión del anuncio, imagen JPEG privada y estado `PENDING`, `REJECTED` o `APPROVED`. La decisión registra fecha y revisor, más motivo de rechazo o referencia y fecha verificadas. |
| Simulación histórica | `simulated_payments` conserva el registro anterior. No representa comprobantes revisados ni abonos comerciales. |

## Transiciones e invariantes

| Estado u operación | Resultado |
| --- | --- |
| Anuncio nuevo de anunciante | `DRAFT` sin publicación ni vencimiento. |
| Envío de comprobante | Sigue `DRAFT`; se registra un `PENDING`. Mientras esté pendiente, se bloquea editar y eliminar. |
| Rechazo y corrección | El intento queda `REJECTED`; un reenvío crea otro `PENDING`. El anuncio sigue privado. |
| Aprobación | Una transacción marca `APPROVED`, cambia a `PUBLIC` y fija `expires_at = published_at + 360 h`. |
| Vencimiento | Desde `expires_at`, la clasificación privada es vencido y se excluye del catálogo. El estado persistido sigue `PUBLIC`. |
| Retiro | Un `PUBLIC` vigente cambia a `WITHDRAWN` y registra `withdrawn_at`. Conserva fechas e historial y deja de aparecer públicamente. |
| Eliminación | Al confirmar la eliminación de un `DRAFT` elegible se borran también sus registros de pago dependientes. |

Las actualizaciones de anuncio o perfil rechazan versiones desactualizadas. Solo puede existir un
comprobante pendiente y uno aprobado por anuncio. La combinación de fecha y referencia
normalizada del abono aprobado es única. Los anuncios demo y los históricos sin fecha computable
no reciben una vigencia artificial.

## Migraciones de referencia

- [Vencimiento y fechas históricas (`0011`)](../../backend/migrations/versions/0011_ad_expiration.py)
  y [retiro voluntario (`0012`)](../../backend/migrations/versions/0012_advertiser_withdrawal.py).
- [Contactos guardados (`0017`)](../../backend/migrations/versions/0017_advertiser_contacts.py)
  y [canales de contacto (`0018`)](../../backend/migrations/versions/0018_contact_channels.py).
- [Comprobantes (`0015`)](../../backend/migrations/versions/0015_payment_receipts.py),
  [decisiones (`0019`)](../../backend/migrations/versions/0019_payment_reviews.py) e
  [importe del aviso (`0020`)](../../backend/migrations/versions/0020_ad_price.py).

Para restricciones completas, consultar los [modelos de anuncios](../../backend/app/ads/models.py)
y [modelos de cuentas](../../backend/app/auth/models.py).
