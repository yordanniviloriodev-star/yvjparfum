# Imagen de la API de YVJPARFUM para publicarla en la nube (Azure, Render, Railway, Fly.io...).
# Se construye en dos etapas:
#   1) "build": usa el SDK de .NET para compilar y publicar la API.
#   2) "final": solo copia lo publicado sobre una imagen pequeña que trae el runtime de ASP.NET.
# Para construirla a mano (desde la carpeta backend):  docker build -t yvjparfum-api .

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Primero solo los .csproj: así Docker reutiliza los paquetes descargados si no cambian.
COPY YvjParfum.slnx ./
COPY src/YvjParfum.Domain/YvjParfum.Domain.csproj src/YvjParfum.Domain/
COPY src/YvjParfum.Application/YvjParfum.Application.csproj src/YvjParfum.Application/
COPY src/YvjParfum.Infrastructure/YvjParfum.Infrastructure.csproj src/YvjParfum.Infrastructure/
COPY src/YvjParfum.Api/YvjParfum.Api.csproj src/YvjParfum.Api/
RUN dotnet restore src/YvjParfum.Api/YvjParfum.Api.csproj

COPY src/ src/
RUN dotnet publish src/YvjParfum.Api/YvjParfum.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app .

# La API escucha en el puerto 8080 dentro del contenedor.
ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production
EXPOSE 8080

# Corre sin permisos de administrador (más seguro).
USER app
ENTRYPOINT ["dotnet", "YvjParfum.Api.dll"]
