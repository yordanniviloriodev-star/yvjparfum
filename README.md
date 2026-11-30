# YVJPARFUM

Plataforma digital de YVJPARFUM, emprendimiento de perfumería en República Dominicana.

## Componentes
- **backend/**: API REST en ASP.NET Core (.NET 10) + SQL Server
- **web/**: sitio web en Next.js + TypeScript
- **mobile/**: app Android en Flutter
- **docs/**: arquitectura, decisiones y bitácora de aprendizaje

## Estado
🚧 En desarrollo. Fase 1 (API del catálogo) completa; Fase 2 (web pública) en curso.

## Cómo ejecutar el backend
1. Copia `.env.example` como `.env` y pon tu contraseña de SQL Server.
2. Levanta la base de datos: `docker compose up -d`
3. Guarda la cadena de conexión (solo una vez):
   ```bash
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" 'Server=localhost,14330;Database=YvjParfumDb;User Id=sa;Password=TU_PASSWORD;TrustServerCertificate=True' --project backend/src/YvjParfum.Api
   ```
4. Ejecuta la API: `dotnet run --project backend/src/YvjParfum.Api`
   - En desarrollo aplica las migraciones y carga datos de ejemplo automáticamente.
   - Documentación interactiva: http://localhost:5107/scalar

## Endpoints del catálogo
| Recurso | Rutas |
| --- | --- |
| Marcas | `GET/POST /api/brands`, `GET/PUT/DELETE /api/brands/{id}` |
| Categorías | `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{id}` |
| Notas olfativas | `GET/POST /api/fragrance-notes`, `GET/PUT/DELETE /api/fragrance-notes/{id}` |
| Perfumes | `GET/POST /api/perfumes` (filtros: `search`, `brandId`, `categoryId`, `gender`, `minPrice`, `maxPrice`, `sortBy`, `page`, `pageSize`), `GET/PUT/DELETE /api/perfumes/{id}` |

## Autor
Yordanni Vilorio Jiminian · [GitHub](https://github.com/yordanniviloriodev-star)