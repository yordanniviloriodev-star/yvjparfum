# Publicar YVJPARFUM en internet (gratis, con beneficios de estudiante)

Mapa de dónde vive cada pieza:

| Pieza | Servicio | Costo |
| --- | --- | --- |
| Web (Next.js) | **AWS Amplify**, plan Basic | $0 (sin tarjeta si te registras con una cuenta social) |
| API (.NET) | **Azure App Service**, plan F1 Free | $0 (o B1 usando el crédito de Azure for Students) |
| Base de datos (SQL Server) | **Azure SQL Database**, oferta gratis | $0 para siempre (32 GB, se pausa sola cuando nadie la usa) |
| Fotos del panel y videos | **Azure Blob Storage** | $0 el primer año (5 GB con Azure for Students) |
| Dominio | **GitHub Student Developer Pack** (Name.com o Namecheap) | $0 el primer año (no incluye .com) |
| Publicación automática | **GitHub Actions** | $0 |

> Los planes gratis son para desarrollo y pruebas. Cuando la tienda venda en serio, conviene pasar a
> planes pagados (Amplify Pro, App Service B1, dominio .com).

---

## Paso 0 — Cuentas (una sola vez)

1. **GitHub Student Developer Pack**: https://education.github.com/pack → *Get your pack*.
   Usa tu correo del ITLA y una foto de tu carnet o constancia de inscripción. La aprobación puede tardar unos días.
2. **Azure for Students**: https://azure.microsoft.com/free/students → regístrate con tu correo del ITLA.
   No pide tarjeta. Te da crédito y servicios gratis; cuando el crédito se acaba, los servicios se detienen (no te cobran).
3. **AWS**: https://aws.amazon.com → crea la cuenta (con Google, sin tarjeta) y elige el **plan gratis**.

## Paso 1 — Base de datos en Azure SQL (gratis)

1. Portal de Azure → busca **Azure SQL** → *Create* → **SQL database**.
2. Busca el cartel **"Apply offer"** (oferta gratis) y actívalo.
3. Grupo de recursos: crea `yvjparfum`. Nombre de la base: `yvjparfum`.
4. Servidor: *Create new* → nombre `yvjparfum-sql` (debe ser único), región **East US 2**,
   autenticación **SQL authentication** con usuario `yvjadmin` y una contraseña fuerte (guárdala).
5. Pestaña *Networking*: **Public endpoint** y marca **Allow Azure services and resources to access this server**.
6. *Review + create*. Al terminar: la base → **Connection strings** → copia la de **ADO.NET**
   y reemplaza `{your_password}` por tu contraseña.

## Paso 2 — Almacenamiento para fotos y videos (Blob Storage)

1. Portal → **Storage accounts** → *Create*. Grupo `yvjparfum`, nombre `yvjparfumarchivos` (único, minúsculas),
   región East US 2, rendimiento **Standard**, redundancia **LRS**.
2. En *Advanced*, activa **Allow enabling anonymous access on individual containers**.
3. Ya creada → **Containers** → *+ Container* → nombre `videos`, nivel de acceso **Blob (anonymous read access for blobs only)**.
4. Entra a `videos` → *Upload* → sube los 40 archivos de `web/public/videos` (`hero-N.mp4` y `hero-N-movil.mp4`).
5. **Access keys** → copia la **Connection string** (la usa la API para guardar las fotos que subas desde el panel).
6. La dirección de los videos queda así: `https://yvjparfumarchivos.blob.core.windows.net/videos`.

## Paso 3 — La API en Azure App Service

1. Portal → **App Services** → *Create* → **Web App**.
   Grupo `yvjparfum`, nombre `yvjparfum-api` (será `https://yvjparfum-api.azurewebsites.net`),
   **Publish: Code**, **Runtime: .NET 10**, **Linux**, región East US 2,
   plan: **Free F1** (gratis; 60 minutos de CPU al día y se "duerme" si nadie la usa)
   o **Basic B1** si quieres usar tu crédito de estudiante (siempre despierta).
2. Ya creada → **Settings → Environment variables** → agrega:

   | Nombre | Valor |
   | --- | --- |
   | `ConnectionStrings__DefaultConnection` | la cadena del Paso 1 |
   | `Jwt__Key` | una clave larga y secreta (en Git Bash: `openssl rand -base64 48`) |
   | `Admin__Email` | tu correo de administrador |
   | `Admin__Password` | tu contraseña del panel |
   | `Cors__AllowedOrigins__0` | la dirección de la web (Paso 4), por ejemplo `https://main.xxxx.amplifyapp.com` |
   | `Cors__AllowedOrigins__1` | tu dominio, por ejemplo `https://yvjparfum.app` (cuando lo tengas) |
   | `Storage__AzureBlob__ConnectionString` | la cadena del Paso 2 |
   | `Google__ClientId` | (opcional) el ID de Google |

3. **Settings → Configuration → General settings**: activa **HTTPS Only**. En *Health check* pon la ruta `/health`.
4. **Settings → Configuration → General settings** → activa **SCM Basic Auth Publishing Credentials** (sin esto el botón del paso siguiente sale gris).
   Luego **Overview → Download publish profile** (descarga un archivo `.PublishSettings`).
5. En GitHub, en tu repositorio → **Settings → Secrets and variables → Actions**:
   - *Secrets* → **New repository secret** → nombre `AZURE_WEBAPP_PUBLISH_PROFILE`, valor: todo el contenido del archivo descargado.
   - *Variables* → **New repository variable** → nombre `AZURE_WEBAPP_NAME`, valor `yvjparfum-api`.
6. Pestaña **Actions** → *API → Azure* → **Run workflow**. Al terminar (verde), abre:
   - `https://yvjparfum-api.azurewebsites.net/health` → debe decir `ok`.
   - `https://yvjparfum-api.azurewebsites.net/api/perfumes` → el catálogo (la API crea las tablas y carga los perfumes sola la primera vez).

Desde ahora, cada `git push` con cambios en `backend/` publica la API automáticamente.

## Paso 4 — La web en AWS Amplify

1. Consola de AWS → **Amplify** → *Create app* → **GitHub** → autoriza y elige `yvjparfum`, rama `main`.
2. **Root directory**: `web` (es un monorepo).
3. Variables de entorno:

   | Nombre | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_API_URL` | `https://yvjparfum-api.azurewebsites.net` |
   | `NEXT_PUBLIC_SITE_URL` | la dirección de Amplify (luego tu dominio) |
   | `NEXT_PUBLIC_VIDEOS_URL` | `https://yvjparfumarchivos.blob.core.windows.net/videos` |
   | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | (opcional) |

4. *Create and deploy*. Al terminar te da la dirección pública (`https://...amplifyapp.com`).
5. Vuelve al Paso 3 y pon esa dirección en `Cors__AllowedOrigins__0`.

Desde ahora, cada `git push` a `main` vuelve a publicar la web sola.

> **Si Amplify da error al compilar** (por ejemplo, si todavía no soporta Next.js 16), usa **Vercel** (https://vercel.com, plan Hobby, gratis):
> *Add New → Project* → importa el repositorio → *Root Directory* `web` → las mismas variables → *Deploy*.
> El plan Hobby es para uso no comercial: sirve mientras estás en desarrollo; cuando empieces a vender, pasa a Vercel Pro o vuelve a Amplify.

## Paso 5 — Tu dominio

1. Con el Student Pack, reclama el dominio gratis:
   - **Name.com**: muchas terminaciones (`.app`, `.dev`, `.studio`, `.live`…). Ejemplo: `yvjparfum.app`.
   - **Namecheap**: `.me` → `yvjparfum.me`.
   (El `.com` no es gratis: cuesta unos US$10–15 al año cuando decidas comprarlo.)
2. Amplify → tu app → **Custom domains** → agrega `yvjparfum.app` y también `www.yvjparfum.app`.
3. Amplify te muestra unos registros DNS (CNAME y de verificación). Cópialos en el panel DNS de tu registrador.
4. Espera la verificación (minutos u horas). El HTTPS (candado) lo pone Amplify gratis.
5. Actualiza `NEXT_PUBLIC_SITE_URL` (Amplify) y `Cors__AllowedOrigins__1` (Azure) con el dominio.

## Paso 6 — Después de publicar

- **Google Search Console** (https://search.google.com/search-console): agrega el dominio y envía `https://tu-dominio/sitemap.xml`.
- **Perfil de Empresa en Google**: pon el enlace de la web.
- **Inicio con Google**: en Google Cloud agrega tu dominio en *Orígenes autorizados de JavaScript*.
- Revisa el uso del mes en Amplify (Basic se pausa si pasas de 100 GB de transferencia) y el crédito en Azure.

## Cómo actualizar la web publicada

```bash
git add .
git commit -m "lo que cambiaste"
git push
```

GitHub Actions publica la API y Amplify publica la web. En unos minutos está en línea.
