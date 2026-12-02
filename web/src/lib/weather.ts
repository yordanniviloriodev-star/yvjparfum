// Clima actual de Nagua con Open-Meteo (gratis, sin clave) y qué tipo de perfume le va.

const NAGUA = { latitude: 19.3832, longitude: -69.8474 };

export interface Weather {
  temperature: number; // °C
  humidity: number; // %
  code: number; // código WMO del clima
  isDay: boolean;
  hour: number; // hora local de RD (0-23)
}

export async function getNaguaWeather(): Promise<Weather | null> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${NAGUA.latitude}&longitude=${NAGUA.longitude}` +
    "&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=America%2FSanto_Domingo";

  try {
    // Se guarda 30 minutos: no hace falta preguntarle el clima a Open-Meteo en cada visita.
    const response = await fetch(url, { next: { revalidate: 1800 } });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      current: { time: string; temperature_2m: number; relative_humidity_2m: number; weather_code: number; is_day: number };
    };
    return {
      temperature: Math.round(data.current.temperature_2m),
      humidity: data.current.relative_humidity_2m,
      code: data.current.weather_code,
      isDay: data.current.is_day === 1,
      hour: Number(data.current.time.slice(11, 13)),
    };
  } catch {
    return null;
  }
}

// Hora actual en RD (por si el clima no responde).
export const currentHourRD = () =>
  Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/Santo_Domingo" }).format(new Date()));

export interface Mood {
  title: string;
  reason: string;
  accords: string[];
  emoji: string;
}

const isRainy = (code: number) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;

// Reglas sencillas: lluvia → cálidos; noche → intensos; mucho calor → frescos; templado → florales y frutales.
export function moodFor(weather: Weather | null, hour = weather?.hour ?? currentHourRD()): Mood {
  const night = hour >= 19 || hour < 5;

  if (weather && isRainy(weather.code))
    return { emoji: "🌧️", title: "Día de lluvia: aromas que abrazan", reason: "Con lluvia, las notas cálidas y cremosas se sienten más acogedoras y duran más.", accords: ["Amaderado", "Vainilla", "Gourmand", "Ambarado", "Dulce"] };

  if (night)
    return { emoji: "🌙", title: "Noche: intensos y seductores", reason: "De noche el ambiente se refresca y es el momento de perfumes con más carácter y estela.", accords: ["Ambarado", "Oud", "Especiado", "Dulce", "Cuero"] };

  if (weather && weather.temperature >= 30)
    return { emoji: "☀️", title: "Calor fuerte: frescura total", reason: `Con ${weather.temperature} °C, los cítricos y acuáticos refrescan sin empalagar.`, accords: ["Cítrico", "Acuático", "Fresco", "Verde", "Marino"] };

  // Si no hay datos del clima, de día se asume calor caribeño.
  if (!weather || weather.temperature >= 26)
    return { emoji: "🌤️", title: "Día cálido: ligeros y alegres", reason: weather ? `${weather.temperature} °C piden fragancias luminosas: frutales, florales y aromáticas.` : "El calor del día pide fragancias luminosas: frutales, florales y aromáticas.", accords: ["Frutal", "Fresco", "Floral", "Aromático", "Tropical"] };

  return { emoji: "🍃", title: "Clima agradable: el momento de lucirte", reason: "Con temperatura suave, casi todo funciona: elegimos florales y maderas elegantes.", accords: ["Floral", "Amaderado", "Especiado", "Almizclado", "Aromático"] };
}
