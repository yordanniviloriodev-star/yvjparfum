// Ayudas para fechas: la API trabaja en UTC ("2026-12-31T03:59:00Z") y los
// campos <input type="datetime-local"> usan la hora local sin zona ("2026-12-30T23:59").

export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

const dateTimeFormat = new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const dateFormat = new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
