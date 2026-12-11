# Investigación: HU-06 Detalles y contacto

## Decisiones

### API de detalle y proyección pública

- **Decisión:** usar `GET /api/v1/ads/{ad_id}` y `PublicAdDetailResponse`, sin crear endpoint o DTO
  paralelo.
- **Justificación:** `backend/app/ads/public_router.py` ya resuelve la ruta; el esquema de detalle
  proyecta ubicación y datos de contacto del anuncio, y excluye propietario, estado interno y
  atributos privados del perfil.
- **Alternativas consideradas:** reutilizar el resumen del listado o devolver el modelo `Ad`
  completo. El resumen carece de descripción/contacto; el modelo completo expondría campos no
  públicos.

### Visibilidad uniforme y vencimiento

- **Decisión:** reutilizar la regla de visibilidad pública del repositorio para detalle y listado:
  estado `PUBLIC` y fecha `expires_at` nula o futura.
- **Justificación:** permite tratar borradores, anuncios retirados, vencidos y UUID válidos
  inexistentes como no disponibles, sin filtrar en frontend. El MVP vigente y HU-07 establecen el
  vencimiento efectivo en búsqueda y detalle, aunque HU-06 histórica lo excluya de sus supuestos.
- **Alternativas consideradas:** basarse solo en `status` o consultar anuncios y ocultarlos
  después en UI. Se descartan porque pueden revelar contenido o divergir de la política vigente.

### Identificador inválido frente a anuncio no disponible

- **Decisión:** conservar validación UUID de FastAPI: identificador malformado produce `422`;
  UUID bien formado sin registro público produce `404` genérico.
- **Justificación:** FR-007 y los escenarios cubren un identificador que no corresponde a un anuncio
  público; el contrato API distingue error de formato de recurso no disponible. No se expone
  información de un recurso privado.
- **Alternativas consideradas:** convertir también los UUID malformados a `404`. No se modifica
  el comportamiento existente porque no es necesario para ocultar anuncios y cambiaría el contrato
  de validación.

### Contacto del anuncio y campos opcionales

- **Decisión:** servir nombre, teléfono y correo del snapshot guardado en el propio anuncio;
  omitir del JSON y de la UI los medios opcionales ausentes.
- **Justificación:** los anuncios mantienen la copia elegida al publicarse; el perfil general es
  privado y sus cambios no deben modificar retrospectivamente los datos publicados. El formulario
  exige al menos un medio, pero el DTO puede omitir uno de los dos.
- **Alternativas consideradas:** consultar el contacto actual de la cuenta o mostrar campos vacíos.
  Se descartan por privacidad y claridad.

### Contexto de retorno

- **Decisión:** pasar la query de búsqueda como estado de navegación desde `AdCard`; validar el
  estado antes de construir el enlace de retorno. Sin contexto, volver a `/anuncios`.
- **Justificación:** conserva página y filtros para una navegación iniciada en resultados y soporta
  visitas directas.
- **Alternativas consideradas:** depender exclusivamente de `history.back()` o guardar la búsqueda
  en servidor. No garantizan retorno al catálogo desde enlaces directos ni se justifican para un
  contexto efímero.

### HU-06 frente a HU-06.1

- **Decisión:** mantener el alcance base HU-06 como visualización de los medios publicados y
  documentar aparte la extensión de WhatsApp ya implementada.
- **Justificación:** el backlog HU-06.1 prescribe la regla de compatibilidad WhatsApp; el código
  actual ya la realiza en el panel de contacto. No debe confundirse con mensajería interna.
- **Alternativas consideradas:** omitir la regla actual del contrato o asignarla al alcance base.
  Se documenta como extensión existente sin cambiar la especificación histórica.

## Evidencia y cobertura existente

- Backend: `backend/tests/contract/test_public_ad_detail_api.py` y
  `backend/tests/integration/test_public_ad_detail_visibility.py`.
- Visibilidad y vencimiento: `backend/tests/integration/test_public_ads.py`.
- Frontend: `frontend/tests/unit/PublicAdDetail.test.tsx`.
- Recorrido integrado: `frontend/tests/e2e/visitor-flow.spec.ts`.

No quedan decisiones técnicas bloqueantes. La diferencia entre UUID inválido (`422`) y anuncio no
disponible (`404`) queda explícita en el contrato.
