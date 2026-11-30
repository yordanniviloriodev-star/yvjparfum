// ===================================================================
//  MODO CLARO / OSCURO SEGÚN LA HORA
//  Entre HORA_CLARO y HORA_OSCURO la web abre en modo claro; el resto del día, en oscuro.
//  Si el visitante pulsa el botón de la luna/sol, su elección se respeta mientras
//  tenga la pestaña abierta (aunque recargue). En una visita nueva vuelve a mandar la hora.
// ===================================================================

export const HORA_CLARO = 6; // 6:00 a. m.
export const HORA_OSCURO = 18; // 6:00 p. m.

// Clave en sessionStorage (dura lo que dure la pestaña abierta).
export const THEME_STORAGE_KEY = "yvj_theme_manual";

export type Theme = "light" | "dark";

// Script que se ejecuta ANTES de pintar la página, para que no "parpadee" en el tema equivocado.
// Va como texto porque se inserta tal cual en el <head>.
export const themeInitScript = `(function(){try{
var t=sessionStorage.getItem("${THEME_STORAGE_KEY}");
if(t!=="light"&&t!=="dark"){var h=new Date().getHours();t=(h>=${HORA_CLARO}&&h<${HORA_OSCURO})?"light":"dark";}
var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t;
}catch(e){}})();`;

// Aplica un tema elegido a mano y lo recuerda en la pestaña.
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  try {
    sessionStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
}
