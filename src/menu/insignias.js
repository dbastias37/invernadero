import {icono} from './dibujo.js'

// La moneda repite la flor de ocho pétalos de la fachada.
export const moneda=`<svg viewBox="0 0 100 100" class="moneda" aria-hidden="true"><defs><linearGradient id="iv-dorado" x1="0" y1="0" x2=".45" y2="1"><stop stop-color="#fff0ad"/><stop offset=".49" stop-color="#eeb464"/><stop offset=".75" stop-color="#ffd988"/><stop offset="1" stop-color="#bb7931"/></linearGradient></defs>
   <circle cx="50" cy="52" r="46" fill="#955525"/><circle cx="50" cy="49" r="45" fill="url(#iv-dorado)" stroke="#ffe19e" stroke-width="2"/>
   <circle cx="50" cy="49" r="37" stroke="#a56831" fill="none" stroke-width="2.8"/>
   <g fill="#895025" transform="translate(12.5 11.5) scale(.75)">
    <path id="iv-peta" d="M50 41C26-2 74-2 50 41Z"/>
    <use href="#iv-peta" transform="rotate(45 50 50)"/><use href="#iv-peta" transform="rotate(90 50 50)"/><use href="#iv-peta" transform="rotate(135 50 50)"/><use href="#iv-peta" transform="rotate(180 50 50)"/><use href="#iv-peta" transform="rotate(225 50 50)"/><use href="#iv-peta" transform="rotate(270 50 50)"/><use href="#iv-peta" transform="rotate(315 50 50)"/><circle cx="50" cy="50" r="8"/>
   </g>
  </svg>`
const sol=`<svg viewBox="0 0 100 100" class="tiempo" aria-hidden="true">
   <defs>
    <linearGradient id="iv-bronce" x1="0" y1="0" x2=".45" y2="1"><stop stop-color="#fff0ad"/><stop offset=".49" stop-color="#eeb464"/><stop offset=".75" stop-color="#ffd988"/><stop offset="1" stop-color="#bb7931"/></linearGradient>
    <g id="iv-rayo"><path d="M50 14l3.4 14-3.4 4-3.4-4z"/><path d="M56 19l1 10 3-8z"/></g>
    <g id="iv-cuarto"><use href="#iv-rayo"/><use href="#iv-rayo" transform="rotate(30 50 50)"/><use href="#iv-rayo" transform="rotate(60 50 50)"/></g>

   </defs>
   <circle cx="50" cy="50" r="47" fill="#102f29" stroke="url(#iv-bronce)" stroke-width="2.7"/>
   <circle cx="50" cy="50" r="42" fill="none" stroke="#c08e4a" stroke-width="1.1"/>
   <g fill="url(#iv-bronce)"><use href="#iv-cuarto"/><use href="#iv-cuarto" transform="rotate(90 50 50)"/><use href="#iv-cuarto" transform="rotate(180 50 50)"/><use href="#iv-cuarto" transform="rotate(270 50 50)"/></g>
   <circle cx="50" cy="50" r="15" fill="url(#iv-bronce)"/>
  </svg>`
const tiempo=tipo=>`<svg viewBox="0 0 100 100" class="tiempo" aria-hidden="true">
   <defs>
    <linearGradient id="iv-bronce" x1="0" y1="0" x2=".45" y2="1"><stop stop-color="#fff0ad"/><stop offset=".49" stop-color="#eeb464"/><stop offset=".75" stop-color="#ffd988"/><stop offset="1" stop-color="#bb7931"/></linearGradient>
    </defs>
   <circle cx="50" cy="50" r="47" fill="#102f29" stroke="url(#iv-bronce)" stroke-width="2.7"/>
   <circle cx="50" cy="50" r="42" fill="none" stroke="#c08e4a" stroke-width="1.1"/>
   ${icono(tipo).replace('<svg ', '<svg x="22" y="22" width="56" height="56" ')}</svg>`
export const climaHUD={sol,luna:tiempo('luna'),lluvia:tiempo('lluvia'),nube:tiempo('nube')}
