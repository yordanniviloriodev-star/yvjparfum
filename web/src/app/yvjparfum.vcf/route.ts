import { locationLabel, phoneE164, site } from "@/lib/site";

// /yvjparfum.vcf: tarjeta de contacto. Al abrirla en el celular aparece
// "Agregar a contactos" con el nombre YVJPARFUM, el teléfono, el correo y la web.
// Así, cuando le escribas o llames a un cliente, le aparece YVJPARFUM.
export function GET() {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${site.name}`,
    `ORG:${site.name}`,
    `TITLE:${site.slogan}`,
    `TEL;TYPE=CELL,VOICE:${phoneE164}`,
    `EMAIL;TYPE=INTERNET:${site.email}`,
    `URL:${site.url}`,
    `ADR;TYPE=WORK:;;;${site.location.city};${site.location.region};;${site.location.country}`,
    // En vCard las comas se escriben como "\,".
    `NOTE:${`Perfumes nicho, de diseñador y árabes. ${locationLabel}.`.replace(/,/g, "\\,")}`,
    "END:VCARD",
  ].join("\r\n");

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="YVJPARFUM.vcf"',
    },
  });
}
