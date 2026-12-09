# Publicar YVJPARFUM a nivel profesional (Azure + Cloudflare)

## Cómo queda armado

```
 Cliente ──► yvjparfum.com ──────► Azure App Service "yvjparfum-web"  (Next.js)
                                      │
             api.yvjparfum.com ──► Azure App Service "yvjparfum-api"  (.NET 10)
                                      │
                                      ├──► Azure SQL Database "yvjparfum"     (datos)
                                      └──► Azure Blob Storage                (fotos y videos)

 Dominio y DNS: Cloudflare   ·   Monitoreo: Application Insights   ·   Publicación: GitHub Actions
```

| Pieza | Servicio | Costo aproximado |
| --- | --- | --- |
| Servidor para la web **y** la API | 1 plan de App Service **Basic B1 (Linux)**: las dos apps comparten el mismo plan | ~US$13/mes |
| Base de datos | Azure SQL Database con la **oferta gratis** (100 000 segundos de vCore y 32 GB al mes) | $0 |
| Fotos y videos | Azure Blob Storage (Standard LRS) | ~US$1–2/mes |
| Monitoreo de errores | Application Insights (5 GB/mes gratis) | $0 |
| Dominio `yvjparfum.com` | Cloudflare Registrar (precio de costo, sin recargos al renovar) | ~US$10.50/año |
| Certificados HTTPS | Certificados administrados de App Service | $0 |
| **Total** | | **~US$15/mes** |

> Los precios son de lista de diciembre 2026 (región East US 2) y pueden cambiar. El tráfico de salida
> de Azure incluye 100 GB/mes gratis; después cuesta unos centavos por GB.

**Cuándo crecer:** si la web se pone lenta o tienes muchas visitas → plan **P0v3** (trae *staging slots* para probar
antes de publicar y escala automática); si la base de datos se queda corta → **Standard S0** (~US$15/mes, 250 GB).
Ambos cambios se hacen con un clic, sin reinstalar nada.

---

## Paso 0 — Cuentas

1. **Azure** (https://azure.microsoft.com) → *Start free / Pay as you go*. Pide tarjeta.
2. **Cloudflare** (https://dash.cloudflare.com/sign-up). Gratis.
3. En Azure → **Cost Management → Budgets** → crea un presupuesto de **US$30/mes** con alerta a tu correo al 80 %.
   Así nunca te llevas una sorpresa en la factura.

## Paso 1 — Comprar el dominio

1. Cloudflare → **Domain Registration → Register Domains** → busca `yvjparfum.com` → compra (~US$10.50/año).
2. Activa la **renovación automática**. El dominio queda con sus DNS ya en Cloudflare.

## Paso 2 — Grupo de recursos

Portal de Azure → **Resource groups** → *Create* → nombre `yvjparfum-prod`, región **East US 2**
(la más cercana a República Dominicana con buenos precios). Todo lo demás se crea dentro de este grupo.

## Paso 3 — Base de datos (Azure SQL, oferta gratis)

1. **Azure SQL** → *Create* → **SQL database**.
2. Arriba aparece el cartel **"Want to try Azure SQL Database for free?"** → pulsa **Apply offer**.
3. Grupo `yvjparfum-prod`, base `yvjparfum`.
4. Servidor: *Create new* → `yvjparfum-sql` (debe ser único), East US 2, **Use SQL authentication**,
   usuario `yvjadmin` y una contraseña fuerte (guárdala en un gestor de contraseñas).
5. **Behavior when free limit reached** → **Auto-pause the database until next month**
   (así nunca te cobra; si un mes se acaba lo gratis, la base se pausa hasta el mes siguiente y te enteras por la alerta).
6. *Networking*: **Public endpoint**, **Allow Azure services and resources to access this server = Yes**.
7. *Review + create*. Luego: la base → **Connection strings → ADO.NET** → copia, reemplaza `{your_password}`
   y cambia `Connection Timeout=30` por `Connection Timeout=60` (la base gratis tarda unos segundos en "despertar").

**Cómo funciona la oferta gratis:** la base se "duerme" sola tras 15 minutos sin visitas y despierta con la siguiente
(esa primera visita tarda ~10–30 segundos). Solo gasta los segundos gratis mientras está despierta. Por eso la API,
en la nube, revisa ofertas y pagos cada 6 horas (`BackgroundJobs__*` = 360), y no cada pocos minutos.

**Vigílala:** la base → *Overview* → **Free amount remaining**. Si ves que se acaba antes de fin de mes (señal de que ya
tienes bastantes visitas), crea una copia en el plan **Basic** (~US$5/mes, siempre despierta): la base → **Copy** →
*Compute + storage* → **Basic**, y cambia la cadena de conexión de la API para que apunte a la copia.

## Paso 4 — Fotos y videos (Blob Storage)

1. **Storage accounts** → *Create* → grupo `yvjparfum-prod`, nombre `yvjparfumarchivos`, East US 2, **Standard**, **LRS**.
2. *Advanced*: activa **Allow enabling anonymous access on individual containers**.
3. Ya creada → **Containers**:
   - `videos` con acceso **Blob (anonymous read access for blobs only)**.
   - `fotos` con el mismo acceso (la API también lo crea sola si no existe).
4. Entra a `videos` → *Upload* → sube los 40 archivos de `web/public/videos`.
   Para cambiar videos después, sube los nuevos con el mismo nombre (o usa **Azure Storage Explorer**, más cómodo).
5. **Access keys** → copia la **Connection string**.
6. **Resource sharing (CORS)** → Blob service → agrega origen `https://yvjparfum.com`, método `GET`, encabezados `*`.

## Paso 5 — El servidor (plan de App Service) y las dos apps

### 5.1 La API

1. **App Services** → *Create* → **Web App**.
2. Grupo `yvjparfum-prod`, nombre `yvjparfum-api`, **Code**, **.NET 10 (LTS)**, **Linux**, East US 2.
3. *Pricing plan*: *Create new* → `yvjparfum-plan` → **Basic B1**.
4. *Monitoring*: **Enable Application Insights → Yes** (crea uno nuevo `yvjparfum-insights`).
5. *Create*. Ya creada:
   - **Settings → Environment variables** → *App settings*:

     | Nombre | Valor |
     | --- | --- |
     | `ConnectionStrings__DefaultConnection` | la cadena del Paso 3 |
     | `Jwt__Key` | clave larga y secreta (Git Bash: `openssl rand -base64 48`) |
     | `Admin__Email` | tu correo de administrador |
     | `Admin__Password` | contraseña fuerte del panel |
     | `Cors__AllowedOrigins__0` | `https://yvjparfum.com` |
     | `Cors__AllowedOrigins__1` | `https://www.yvjparfum.com` |
     | `Storage__AzureBlob__ConnectionString` | la cadena del Paso 4 |
     | `Google__ClientId` | (opcional) el ID de Google |
     | `Email__Host` | `smtp.gmail.com` (recordatorios de pagos sin confirmar) |
     | `Email__User` | `yvjparfum@gmail.com` |
     | `Email__Password` | una **contraseña de aplicación** de Google (cuenta de Google → Seguridad → Contraseñas de aplicaciones) |
     | `Email__To` | a qué correo te llegan los avisos |
     | `Email__PanelUrl` | `https://yvjparfum.com` |
     | `BackgroundJobs__OfferCheckMinutes` | `360` (deja dormir la base gratis) |
     | `BackgroundJobs__PaymentReminderMinutes` | `360` |

   - **Configuration → General settings**: **HTTPS Only = On**, **Always On = On**, **Minimum TLS 1.2**,
     **SCM Basic Auth Publishing Credentials = On** (para el perfil de publicación).
   - **Monitoring → Health check** → ruta `/health`.
   - **Overview → Download publish profile**.

### 5.2 La web

1. **App Services** → *Create* → **Web App** → nombre `yvjparfum-web`, **Code**, **Node 22 LTS**, **Linux**,
   East US 2, plan **`yvjparfum-plan`** (el mismo de la API: no pagas otro servidor).
2. Application Insights: usa el mismo `yvjparfum-insights`.
3. Ya creada:
   - **Configuration → General settings**: **Startup Command** = `node server.js`; **HTTPS Only**, **Always On**, TLS 1.2,
     **SCM Basic Auth Publishing Credentials = On**.
   - **Environment variables**: `HOSTNAME` = `0.0.0.0` y `SCM_DO_BUILD_DURING_DEPLOYMENT` = `false`
     (la web ya llega compilada desde GitHub).
   - **Health check** → ruta `/`.
   - **Overview → Download publish profile**.

## Paso 6 — Publicación automática con GitHub Actions

En GitHub → tu repositorio → **Settings → Secrets and variables → Actions**:

**Secrets** (información secreta):

| Nombre | Valor |
| --- | --- |
| `AZURE_WEBAPP_PUBLISH_PROFILE` | contenido completo del perfil de la **API** |
| `AZURE_WEB_PUBLISH_PROFILE` | contenido completo del perfil de la **web** |

**Variables**:

| Nombre | Valor |
| --- | --- |
| `AZURE_WEBAPP_NAME` | `yvjparfum-api` |
| `AZURE_WEB_NAME` | `yvjparfum-web` |
| `NEXT_PUBLIC_API_URL` | `https://api.yvjparfum.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://yvjparfum.com` |
| `NEXT_PUBLIC_VIDEOS_URL` | `https://yvjparfumarchivos.blob.core.windows.net/videos` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | (opcional) |

Luego pestaña **Actions** → corre **API → Azure** y después **Web → Azure** (*Run workflow*). Cuando ambos salgan en verde:

- `https://yvjparfum-api.azurewebsites.net/health` → `ok` (la primera vez la API crea las tablas y carga el catálogo).
- `https://yvjparfum-web.azurewebsites.net` → la tienda (aún sin dominio).

> Mientras no conectes el dominio (Paso 7), pon temporalmente `NEXT_PUBLIC_API_URL` con la dirección
> `azurewebsites.net` de la API y agrega la de la web en `Cors__AllowedOrigins__2`, para probar.

## Paso 7 — Conectar el dominio

Para cada app: App Service → **Settings → Custom domains → + Add custom domain** →
*Domain provider: All other domain services* → *TLS/SSL: App Service Managed Certificate*.
Azure te muestra los registros que debes crear. En Cloudflare → `yvjparfum.com` → **DNS → Records**, créalos
con la **nube gris (DNS only)**, así Azure puede emitir y renovar los certificados él mismo:

| App | Dominio | Registros en Cloudflare |
| --- | --- | --- |
| `yvjparfum-web` | `yvjparfum.com` | `A` `@` → la IP que muestra Azure · `TXT` `asuid` → el código de verificación |
| `yvjparfum-web` | `www.yvjparfum.com` | `CNAME` `www` → `yvjparfum-web.azurewebsites.net` · `TXT` `asuid.www` → código |
| `yvjparfum-api` | `api.yvjparfum.com` | `CNAME` `api` → `yvjparfum-api.azurewebsites.net` · `TXT` `asuid.api` → código |

Pulsa **Validate → Add**. En unos minutos cada dominio queda con candado (HTTPS gratis, se renueva solo).
Al terminar, vuelve a correr **Web → Azure** si cambiaste alguna variable.

## Paso 8 — Después de publicar

- **Google Search Console**: agrega `yvjparfum.com` (verificación por DNS en Cloudflare) y envía `https://yvjparfum.com/sitemap.xml`.
- **Perfil de Empresa en Google**: pon `https://yvjparfum.com` como sitio web.
- **Inicio con Google** (si lo usas): Google Cloud → *Credentials* → agrega `https://yvjparfum.com` en *Authorized JavaScript origins*.
- **Correo con tu dominio** (opcional): `ventas@yvjparfum.com` con Zoho Mail (plan gratis) o Google Workspace; Cloudflare *Email Routing* reenvía gratis a tu Gmail.
- **Application Insights → Failures**: ahí ves los errores reales de los clientes.
- **Azure SQL → Backups**: restaura la base a cualquier minuto de los últimos 7 días si algo sale mal.

## Cómo publicar cambios desde ahora

```bash
git add .
git commit -m "lo que cambiaste"
git push
```

Si cambiaste algo en `backend/`, se publica la API; si cambiaste algo en `web/`, se publica la web. En 3–6 minutos está en línea.
