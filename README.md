# YVJPARFUM

Plataforma digital de YVJPARFUM, emprendimiento de perfumería en República Dominicana.

## Componentes
- **backend/**: API REST en ASP.NET Core (.NET 10) + SQL Server
- **web/**: sitio web en Next.js + TypeScript
- **mobile/**: app Android en Flutter
- **docs/**: arquitectura, decisiones y bitácora de aprendizaje

## Estado
🚧 En desarrollo. API del catálogo y primera versión de la web listas.

## Cómo ejecutar el backend
1. Copia `.env.example` como `.env` y pon tu contraseña de SQL Server.
2. Levanta la base de datos: `docker compose up -d`
3. Guarda la cadena de conexión (solo una vez):
   ```bash
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" 'Server=localhost,14330;Database=YvjParfumDb;User Id=sa;Password=TU_PASSWORD;TrustServerCertificate=True' --project backend/src/YvjParfum.Api
   dotnet user-secrets set "Jwt:Key" 'UNA_CLAVE_LARGA_Y_ALEATORIA_DE_AL_MENOS_32_CARACTERES' --project backend/src/YvjParfum.Api
   dotnet user-secrets set "Admin:Email" 'tu-correo@ejemplo.com' --project backend/src/YvjParfum.Api
   dotnet user-secrets set "Admin:Password" 'UNA_CONTRASENA_SEGURA' --project backend/src/YvjParfum.Api
   ```
4. Ejecuta la API: `dotnet run --project backend/src/YvjParfum.Api`
   - En desarrollo aplica las migraciones y carga datos de ejemplo automáticamente.
   - Documentación interactiva: http://localhost:5107/scalar

## Cómo ejecutar la web
1. Con la API encendida, entra a `web/` y copia `.env.example` como `.env.local`.
2. Instala las dependencias: `npm install`
3. Ejecuta: `npm run dev` y abre http://localhost:3000
4. Panel de administración: http://localhost:3000/admin (usa el correo y la contraseña de `Admin:*`)

## Endpoints del catálogo
| Recurso | Rutas |
| --- | --- |
| Marcas | `GET/POST /api/brands`, `GET/PUT/DELETE /api/brands/{id}` |
| Categorías | `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{id}` |
| Notas olfativas | `GET/POST /api/fragrance-notes`, `GET/PUT/DELETE /api/fragrance-notes/{id}` |
| Autenticación | `POST /api/auth/login` |
| Avisos de reposición | `POST /api/stock-alerts` (público), `GET /api/stock-alerts`, `POST /api/stock-alerts/{id}/notified` |
| Perfumes | `GET/POST /api/perfumes` (filtros: `search`, `brandId`, `categoryId`, `gender`, `availability`, `hideComingSoon`, `minPrice`, `maxPrice`, `sortBy`, `page`, `pageSize`), `GET/PUT/DELETE /api/perfumes/{id}`, `POST /api/perfumes/{id}/image` |

## Autor
Yordanni Vilorio Jiminian · [GitHub](https://github.com/yordanniviloriodev-star)
Las rutas que crean, modifican o eliminan datos requieren el token del administrador (`Authorization: Bearer ...`).
