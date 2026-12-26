import {html} from '../menu/dibujo.js'
import {porClave} from '../vivero/catalogo.js'
import {recipiente} from './pasaporte.js'
import atlas from '../estudio/estampas.json' with {type:'json'}
import fotos from '../../assets/plantipedia/fotos.json' with {type:'json'}

const trazos={
 amigos:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M11.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM15 4a3.5 3.5 0 0 1 0 7m2 2q5 1 5 6',
 cartas:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-8m6 0 7 8',
 perfil:'M3 3h18v18H3zM7 18q0-5 5-5t5 5M12 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
 plantas:'M12 14q0-10 9-11 0 9-9 9M12 13Q3 13 3 5q8 0 9 8m-5 2h10l-1 6H8Z',
 cerrar:'M5 5l14 14M19 5L5 19',mas:'M12 4v16M4 12h16',
 copiar:'M8 8h12v13H8zM4 16V3h12',actualizar:'M20 12a8 8 0 1 1-2-5M19 3v5h-5',
 volver:'M10 5l-7 7 7 7M3 12h18',lapiz:'M3 21l1-5L17 3l4 4L8 20zM14 6l4 4'
}
export const icono=k=>`<svg aria-hidden="true" class="trazo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${trazos[k]}"/></svg>`
export function retrato(indice){
 const n=Number.isInteger(indice)&&indice>=0&&indice<12?indice:0
 const [piel,pelo,ropa,fondo]=[
  ['#edab7f','#553529','#38665b','#eed197'],['#af684d','#332631','#a5573c','#d9dca8'],
  ['#f1b28a','#ad512f','#576396','#f4ceac'],['#884937','#281f22','#356665','#f7c887'],
  ['#e39869','#3c2927','#a0473b','#bed5c3'],['#cd825c','#d8d2b9','#346473','#f8dfa8']
 ][n%6]
 const sombrero=n%3!==1
 return `<svg aria-hidden="true" class="retrato" viewBox="0 0 100 100">
 <circle cx="50" cy="50" r="50" fill="${fondo}"/>
 <path fill="${pelo}" d="${n<6?'M16 81Q13 42 27 27Q49 9 73 30Q85 46 86 80Q45 96 16 81':'M22 46Q18 22 45 19T78 46L70 63H30Z'}"/>
 <path fill="${ropa}" d="M10 96Q19 70 50 70T90 96V105H10"/>
 <path fill="#eddcbb" d="M26 76L33 73L36 88H64L67 73L74 76L71 100H29Z"/>
 <path fill="${piel}" d="M42 65H58V76Q50 83 42 76Z"/><g fill="${piel}"><circle cx="26" cy="50" r="6"/><circle cx="74" cy="50" r="6"/><rect x="26" y="23" width="48" height="48" rx="22"/></g>
 <path fill="${pelo}" d="M24 50Q17 19 51 18Q80 16 76 51L64 34Q53 42 33 40Z"/>
 <g fill="#34251e"><ellipse cx="40" cy="50" rx="2.3" ry="3.6"/><ellipse cx="60" cy="50" rx="2.3" ry="3.6"/></g>
 <g fill="#c34c37" opacity=".34"><ellipse cx="34" cy="56" rx="4" ry="2.6"/><ellipse cx="66" cy="56" rx="4" ry="2.6"/></g>
 ${n%4===1||n%4===3?'<g stroke="#372d2b" fill="none" stroke-width="1.6"><circle cx="39" cy="50" r="8"/><circle cx="61" cy="50" r="8"/><path d="M47 50h6"/></g>':''}
 <path fill="none" stroke="#663027" stroke-width="1.7" stroke-linecap="round" d="M45 60Q50 65 55 60"/>
 ${sombrero?`<path fill="#d69842" d="M24 33Q27 9 41 13Q50 16 59 13Q74 10 76 33Z"/><path fill="${ropa}" d="M25 27H75L77 35H23Z"/><ellipse fill="#efbf64" cx="50" cy="35" rx="41" ry="5"/>`:`<path fill="${ropa}" d="M21 34Q28 6 53 11Q77 13 79 34Q47 27 21 34"/><circle cx="54" cy="10" r="6" fill="${ropa}"/>`}
 <path fill="#47623b" d="M65 29Q57 29 54 19Q65 21 65 29M66 29Q75 29 80 18Q68 18 66 29"/>
 <g transform="translate(67 26)">${Array.from({length:7},(_,i)=>'<ellipse fill="#fff5cf" rx="2.7" ry="4" cy="-4" transform="rotate('+i*360/7+')"/>').join('')}<circle r="3.6" fill="#d47728"/></g></svg>`
}
export const mostrarId=k=>k?.match(/.{1,4}/g)?.join(' ')||''
export const fecha=t=>new Date(t).toLocaleDateString('es-CL',{day:'numeric',month:'short',year:'numeric'})
export const sello=(k='O003',v=0)=>{
 const foto=atlas[k]?.[v]||atlas[k]?.[0]||fotos[k]||atlas.O003[0]
 return `<img class="estampa" alt="" src="${foto.startsWith('data:')?foto:'data:image/webp;base64,'+foto}">`
}
export function nombrePlanta(p){
 const f=porClave.get(p.clave)
 return f.nombre+' · '+f.formas[p.variante]
}
export function historia(p){
 const f=p.pasaporte,o=f.origen,n=f.duenos.at(-1)?.nombre
 const resumen=Object.entries(f.resumen).map(([k,n])=>html(k)+' × '+n).join(' · ')
 return `<section class="credencial planta">${sello(p.clave,p.variante)}<div><small>Pasaporte botánico</small>
 <h3>${html(porClave.get(p.clave).nombre)}</h3><i>${html(porClave.get(p.clave).latin||'')}</i>
 <div>${html(porClave.get(p.clave).formas[p.variante])} · Semilla visual ${p.semillaVisual}</div></div></section>
 <p class="identificador">ID · ${html(f.uid)}</p>
 <div class="origen"><strong>${o?'Día '+o.dia+' · '+fecha(o.fecha):'Fecha de siembra desconocida'}</strong>
 <p>${o?html(o.metodo+' · '+o.lugar+' · '+o.medio)+'<br>Registrada por '+html(o.nombre):'Esta planta ya existía cuando comenzó el registro.'}</p>
 ${o?.madre?'<p class="identificador">Planta madre · '+html(o.madre)+'</p>':''}
 <p>Ahora en ${html(recipiente(p.lugar))}${n?' · Al cuidado de '+html(n):''}</p></div>
 ${f.duenos.length?'<h4>Quién la cuidó</h4>'+f.duenos.map((d,i)=>'<p>'+html(d.nombre)+' · '+(i?'Recibida el ':'Enviada el ')+fecha(d.fecha)+'</p>').join(''):''}
 <h4>Historia de cultivo</h4>
 ${f.diario.length?'<ol>'+f.diario.slice().reverse().map(r=>'<li><small>Día '+r.dia+'</small><span>'+html(r.texto)+(r.valor?' · '+r.valor+' ml':'')+'</span></li>').join('')+'</ol>':'<p>El próximo cuidado aparecerá aquí.</p>'}
 ${resumen?'<p>Registros anteriores · '+resumen+'</p>':''}`
}
