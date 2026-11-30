# Logo de YVJPARFUM

El isotipo oficial (la V con la Y y el punto) se tomó en formato vectorial del
`Kit_de_marca_YVJPARFUM.pdf`. Ya no hace falta poner ningún `logo.png` aquí.

| Archivo | Uso |
|---|---|
| `logo-mark-navy.svg` | Isotipo en azul primario #133C67 (fondos claros) |
| `logo-mark-white.svg` | Isotipo en blanco (fondos azules u oscuros) |
| `logo-mark-turquoise.svg` | Isotipo en turquesa #21E2EE (acentos) |

En la web el logo se dibuja con el componente `src/components/LogoMark.tsx`,
que toma el color del texto (`currentColor`): por eso cambia solo entre
modo claro (azul) y modo oscuro (blanco).

El ícono de la pestaña del navegador (favicon) está en `src/app/icon.svg`.
