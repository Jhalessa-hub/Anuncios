# Despliegue de AnunciosYa

El repositorio admite el despliegue existente con React en Vercel y FastAPI en
Render, o un servicio único en Render mediante `render.yaml`. Ambos usan
PostgreSQL en Supabase.

## Arquitectura: Cloudflare Workers, Render y Supabase

El Worker `anuncios` sirve el build estático de Vite y reenvía `/api/*` a Render.
El navegador conserva el mismo origen para la web y la API; así las cookies de
sesión, CSRF y las redirecciones de Google OAuth siguen funcionando sin exponer
una URL de API distinta al cliente.

```text
Navegador → Cloudflare Worker `anuncios` (SPA y /api/*)
                                     └─ Render (FastAPI) → Supabase (PostgreSQL)
```

### Cloudflare Workers

La configuración del Worker está en `frontend/wrangler.jsonc`; el handler de
`frontend/worker/index.ts` usa los assets compilados de Vite y pasa las rutas API
al proxy común `frontend/src/lib/cloudflare-api-proxy.ts`. Configurar el Worker
`anuncios` conectado a `Jhalessa-hub/Anuncios` con la rama de producción
`actualizacion-mvp` y estos valores de **Settings → Build**:

- **Root directory:** `frontend`
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`

La aplicación ya usa `/api/v1` en producción. No establecer
`VITE_API_BASE_URL` a otro host. Después de crear el backend en Render, añadir
`ANUNCIOSYA_API_ORIGIN` en **Settings → Variables and Secrets** del Worker con
su origen HTTPS, sin ruta (actualmente `https://anunciosya-api.onrender.com`).
Esta URL pública se configura en `frontend/wrangler.jsonc`; no es una clave
secreta. Si cambia el dominio de Render, actualizarla y desplegar de nuevo.

### Render: servicio API

Crear un Blueprint desde `render-api.yaml` (en el panel de Render, especificar
ese archivo como ruta del Blueprint). Este recurso usa `backend/Dockerfile`, no
el `Dockerfile` de la raíz, que compila y sirve el frontend junto al backend.
Está configurado con el plan gratuito de Render para evitar cargos. El servicio
se suspende tras un periodo sin tráfico y la primera petición posterior puede
tardar cerca de un minuto; sirve para pruebas, pero no para una web que necesite
estar disponible inmediatamente.

Completar en el panel de Render los secretos solicitados:

- `ANUNCIOSYA_DATABASE_URL`: URL PostgreSQL de Supabase con SSL obligatorio.
- `ANUNCIOSYA_PAYMENT_REVIEWER_IDS`: lista JSON de UUID de cuentas revisoras,
  por ejemplo `["UUID_DE_LA_CUENTA"]`. Puede dejarse `[]` hasta registrar la
  cuenta revisora; después de crearla, actualizar esta variable y desplegar de
  nuevo.
- Si se habilita Google, agregar `ANUNCIOSYA_GOOGLE_CLIENT_ID`,
  `ANUNCIOSYA_GOOGLE_CLIENT_SECRET` y `ANUNCIOSYA_GOOGLE_REDIRECT_URI`.
  El callback debe ser `https://TU_DOMINIO/api/v1/auth/google/callback`, bajo
  el mismo dominio público del Worker. Configurar la misma URI en Google.

El contenedor ejecuta Alembic y carga los catálogos de ubicación al iniciar.
En el Blueprint de demostración, `ANUNCIOSYA_SEED_DEMO_ADS=true` también carga
anuncios ficticios marcados como demo; cambia la variable a `false` para dejar
de sincronizarlos. Antes de usar una base con información existente, sacar y
verificar un respaldo; las migraciones son cambios persistentes.

### Supabase PostgreSQL

Crear un proyecto PostgreSQL separado para producción y seleccionar una región
compatible con la del backend. Copiar desde **Connect** la URL indicada para el
tipo de red de Render. Preferir conexión directa para el backend persistente; si
no hay conectividad de red compatible, utilizar **Session pooler**. No poner
credenciales ni claves de Supabase en el frontend o en el repositorio.

AnunciosYa conecta directamente con PostgreSQL a través de SQLAlchemy y Alembic;
no usa Supabase Auth, el cliente Supabase ni su Data API. Los planes gratuitos
pueden pausarse por inactividad y no ofrecen backups automáticos descargables.
Para datos de producción, usar un plan con backups, revisar los límites de
almacenamiento y practicar una restauración. Mantener además copias externas
periódicas.

Los comprobantes JPEG normalizados se guardan hoy como `BYTEA` en PostgreSQL
(máximo 1 MB por imagen) y solo se entregan mediante rutas privadas autorizadas.
No se requiere Storage para el primer despliegue. Si el volumen crece, migrar
a un bucket **privado** y conservar la autorización del backend; nunca usar un
bucket público para comprobantes.

### Publicación y comprobaciones

1. Revisar `git status` y confirmar que no se suban archivos `.env`, URLs de base
   de datos ni credenciales. Conectar el repositorio a Cloudflare y Render.
2. Crear Supabase, registrar su URL como secreto en Render y aprobar el Blueprint.
3. Copiar el dominio HTTPS asignado a Render a `ANUNCIOSYA_API_ORIGIN` en el Worker.
4. Probar `https://TU_WORKER.workers.dev/api/v1/health`, registro, inicio/cierre de sesión,
   CSRF, creación/edición/eliminación de borradores, comprobante privado, acceso
   revisor, búsqueda pública y exclusión de avisos privados.
5. Verificar el callback de Google si se activa, y repetir pruebas en un
   navegador móvil. Configurar un dominio personalizado en el Worker cuando se
   disponga de uno; no es requisito para probar el dominio `workers.dev`.

La revisión de pagos incluida en el MVP **no procesa cobros reales**: utiliza un
QR ficticio y una decisión manual de un revisor. Antes de cobrar comercialmente
hay que elegir e integrar un proveedor de pagos, verificar pagos de manera
confiable y probar sus webhooks. Tampoco hay envío de correo configurado en el
backend; añadir un proveedor de correo solo será necesario si se incorporan
verificación de correo, recuperación de contraseña o notificaciones.

## Actualizar un despliegue existente de Vercel y Render

- En Render conserva el directorio raíz `backend` y su `Dockerfile`. El
  contenedor aplica las migraciones pendientes y carga las ubicaciones al
  arrancar. Configura `ANUNCIOSYA_DATABASE_URL` con la conexión de Supabase,
  `ANUNCIOSYA_ENVIRONMENT=production` y `ANUNCIOSYA_SESSION_COOKIE_SECURE=true`.
- En Vercel conserva `frontend` como directorio raíz. El build usa `/api/v1`
  por defecto. Si Vercel ya tiene `VITE_API_BASE_URL`, debe valer `/api/v1`
  para que `frontend/vercel.json` reenvíe las peticiones a Render en el mismo
  origen del navegador. Ajusta el destino de la regla si cambias de servicio.
- Para habilitar Google posteriormente, usa como URI de retorno
  `https://TU_DOMINIO_WEB/api/v1/auth/google/callback`: debe ser el dominio
  público de Vercel o su dominio personalizado, servido por la misma regla de
  reenvío.

## Límites del plan gratuito

- Render suspende el servicio después de 15 minutos sin tráfico. La primera
  visita posterior puede tardar cerca de un minuto.
- Los límites de conexiones, almacenamiento y cómputo dependen del plan de Supabase.
- Render no ofrece un SLA para servicios gratuitos. Esta opción es adecuada
  para una prueba con aproximadamente 10 usuarios, no para un servicio crítico.
- No usar PostgreSQL Free de Render: la base gratuita expira después de 30 días.

## 1. Publicar el código en GitHub

Desde la raíz del proyecto:

```powershell
git init
git add .
git commit -m "Preparar AnunciosYa para producción"
git branch -M main
```

Crea en GitHub un repositorio **privado** vacío llamado `AnunciosYa`. No marques
las opciones para crear README, `.gitignore` ni licencia. Después ejecuta los
dos comandos que GitHub muestra bajo “push an existing repository”, por ejemplo:

```powershell
git remote add origin https://github.com/TU_USUARIO/AnunciosYa.git
git push -u origin main
```

`backend/.env` está ignorado y no debe agregarse. Antes del push, comprueba:

```powershell
git status
git ls-files | Select-String -Pattern '(^|/)\.env($|\.)'
```

El segundo comando solo debe mostrar archivos `.env.example`.

## 2. Crear PostgreSQL en Supabase

1. Crea un proyecto en <https://supabase.com/> y elige una región cercana a los usuarios.
2. En **Project Settings → Database → Connection string**, selecciona URI.
3. Usa la conexión directa si el host es accesible desde el proveedor del backend.
   Si necesitas IPv4, usa el **Session pooler** de Supabase (puerto `5432`), no
   el pooler en modo Transaction (puerto `6543`).
4. Conserva usuario, contraseña, host y nombre de base como secreto.

Supabase entrega una URL similar a:

```text
postgresql://postgres.PROJECT_REF:CONTRASEÑA@HOST:5432/postgres?sslmode=require
```

Configura **SSL obligatorio** y copia la URL completa a `ANUNCIOSYA_DATABASE_URL`
en Render. AnunciosYa adapta el controlador asíncrono y el parámetro SSL para
SQLAlchemy y Alembic. No uses la `service_role` key ni la `anon` key como URL de
base de datos; el backend se conecta directamente a PostgreSQL. Nunca pongas la
URL ni sus credenciales en el frontend, GitHub, `.env.example`, capturas ni
documentación.

Las migraciones Alembic crean las tablas y los índices al iniciar el servicio.
Desactiva la Data API de Supabase en los ajustes del proyecto: el navegador
consulta FastAPI y solo el servidor usa la conexión a PostgreSQL.

## 3. Crear un servicio único en Render

1. Crea una cuenta gratuita en <https://render.com/> usando GitHub.
2. Selecciona **New → Blueprint**.
3. Autoriza el repositorio privado `AnunciosYa`.
4. Render detectará `render.yaml`.
5. Cuando solicite `ANUNCIOSYA_DATABASE_URL`, pega la URL PostgreSQL de Supabase.
6. Configura `ANUNCIOSYA_PAYMENT_REVIEWER_IDS` como una lista JSON de UUID de las
   cuentas revisoras autorizadas, por ejemplo `["UUID_DE_LA_CUENTA"]`.
7. Confirma el despliegue.

El contenedor realiza automáticamente:

1. build del frontend;
2. instalación del backend;
3. `alembic upgrade head`;
4. carga idempotente del catálogo de departamentos y provincias;
5. inicio de FastAPI y entrega de la SPA.

En producción no se cargan anuncios de demostración automáticamente. Solo se
cargan las ubicaciones necesarias para crear anuncios y buscar. El seed local de
anuncios demo sigue disponible mediante `uv run python -m seed.seed_demo`.

Render asignará una dirección similar a:

```text
https://anunciosya.onrender.com
```

No es necesario comprar dominio. HTTPS y las cookies seguras quedan activos.

## 4. Validar producción

Comprueba:

- `https://TU_SERVICIO.onrender.com/api/v1/health` responde `{"status":"ok"}`;
- la portada abre y permite navegar;
- registro, login y cierre de sesión funcionan;
- un borrador se puede crear, editar y eliminar;
- un comprobante de prueba deja el borrador «En revisión» y fuera del catálogo público;
- las publicaciones existentes conservan su vencimiento;
- un anuncio retirado o vencido no aparece públicamente.

## 5. Activar acceso con Google (opcional)

En el cliente de tipo **Aplicación web** de Google Auth Platform añade la
URL HTTPS de retorno de tu servicio entre las **URI de redireccionamiento
autorizadas**. Ejemplo:

```text
https://TU_SERVICIO.onrender.com/api/v1/auth/google/callback
```

En **Environment** de Render configura `ANUNCIOSYA_GOOGLE_CLIENT_ID`,
`ANUNCIOSYA_GOOGLE_CLIENT_SECRET` y `ANUNCIOSYA_GOOGLE_REDIRECT_URI`, con la misma
URL exacta. React y FastAPI comparten origen, así que no hace falta definir
`ANUNCIOSYA_GOOGLE_FRONTEND_ORIGIN`. Las cookies HTTPS deben estar activas.
Tras el despliegue, verifica el registro, el inicio de sesión y la vinculación
desde **Mi perfil** con una cuenta admitida por la audiencia de Google.

## Operación y datos

- Cada push a `main` inicia un despliegue automático.
- Las migraciones se aplican antes de iniciar el servidor.
- Los datos viven en Supabase y sobreviven reinicios y despliegues de Render.
- Exporta periódicamente una copia con Supabase o `pg_dump`; un plan gratuito no
  sustituye una estrategia de respaldo.
- Los comprobantes se guardan como `BYTEA` en PostgreSQL para mantenerlos privados
  y servirlos solo tras autorización del backend. Es compatible con Supabase; si
  el volumen crece, conviene migrar esos binarios a un bucket privado de Supabase
  Storage antes de aumentar los límites de archivo.
- Si el proyecto deja de ser una prueba o necesita respuesta inmediata, cambia
  el servicio Render a un plan sin suspensión.
