import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Para publicar en Azure App Service: "next build" arma una carpeta .next/standalone con solo
  // lo necesario para correr la web (node server.js), mucho más liviana que todo node_modules.
  output: "standalone",
  // Para ver la web en el celular (ver-en-celular.bat): el modo desarrollo de Next.js
  // solo acepta otras direcciones si se las indicamos. El script pasa la IP de tu PC en YVJ_DEV_HOST.
  allowedDevOrigins: process.env.YVJ_DEV_HOST ? [process.env.YVJ_DEV_HOST] : [],
};

export default nextConfig;
