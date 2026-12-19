import {especies,inspeccion} from '../cultivo/index.js'
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const clp=n=>'$'+n.toLocaleString('es-CL')
export const tiempo=n=>n?Math.floor(n/60)+' min'+(n%60?' '+Math.ceil(n%60)+' s':''):'Inmediato'
export const nombre=p=>especies[p.especie].nombre
export const btn=(id,texto,clase='',props='')=>`<button type="button" class="${clase}" data-a="${esc(id)}" ${props}>${texto}</button>`
export const select=(id,label,items,actual)=>`<label>${label}<select data-i="${id}">${items.map(([v,n])=>
  `<option value="${esc(v)}" ${v==actual?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`
export const opciones=(id,label,lista,actual)=>select(id,label,lista.map((n,i)=>[i,n]),actual)
export const marca=`<svg aria-hidden="true" viewBox="0 0 106 78" stroke="currentColor" fill="none" stroke-width="2.3" stroke-linecap="round">
 <path d="M52 73Q53 29 79 13M52 68Q45 45 19 36M56 50Q67 33 93 37M51 56Q57 28 40 13"/>
 <path d="M47 55Q16 64 9 29Q39 28 47 55ZM57 52Q69 21 99 34Q87 61 57 52ZM52 36Q27 33 37 4Q55 8 52 36ZM62 32Q57 6 86 6Q88 29 62 32Z"/>
 <circle cx="25" cy="13" r="2.5"/><circle cx="78" cy="64" r="2.5"/></svg>`
export const visor=`<div class="visor"><canvas tabindex="0" aria-label="Vista 3D. Usa las flechas para girar"></canvas>
  <div class="herramientas">${btn('v:girar','↻ Girar')}${btn('v:zoom','+  Lupa')}${btn('v:base','Ver base')}</div></div>`
export const cerrar=btn('volver','×','cerrar','aria-label="Volver"')
export const modal=(tipo,titulo,contenido,clase='')=>`<section role="dialog" aria-modal="true" aria-label="${esc(titulo)}" class="hoja ${clase}">
  <header><div><small>${tipo}</small><h2>${titulo}</h2></div>${cerrar}</header>${contenido}</section>`
export const vivas=s=>Object.values(s.cultivo.plantas).filter(p=>!p.final&&p.ubicacion.sede===s.sede)
export function consejo(p){
  const r=inspeccion(p)
  if(p.enMano)return 'Asienta el cepellón o devuélvelo a su lugar.'
  if(r)return r.tratado?r.riesgo+' · En recuperación':r.confirmado?r.accion:r.senal+'. '+r.revision+'.'
  if(p.final)return 'Puedes volver a sembrar en esta celda.'
  if(p.cuarentena)return 'Sigue en observación. Puedes volver a integrarla cuando esté sana.'
  if(p.limitante)return ({agua:p.humedad01>.5?'Hay mucha humedad. Deja escurrir.':'La tierra se secó. Riega la base.',
    luz:'Comprueba la luz del día y las horas de oscuridad.',aire:'Está húmeda, pero le falta aire.',
    nutricion:'Revisa las reservas y el pH.',temperatura:'Revisa la temperatura.'})[p.limitante]
  return ({lista_para_cajon:'El pan de tierra sale entero. Pásala al cajón.',lista_para_enmacetar:'Elige maceta o déjala crecer aquí.',
    apta_venta:p.rescate?'Lista para volver a la vitrina.':'Ya se afirmó. Puedes ponerle precio.',lista_cosecha:'Ya puedes recoger la producción.'})[p.espera]??
    ('Tierra fresca. '+(p.indice===0?'La raíz está abriendo camino.':especies[p.especie].cuidado))
}
export const fase=p=>p.cuarentena?'En cuarentena':p.fase.replaceAll('_',' ')
export const errores={SIN_STOCK:'Faltan insumos. Revisa la bodega y las entregas.',SIN_SALDO:'Faltan fondos. Prueba con menos unidades.',
  SIN_ESPACIO:'No queda espacio. Revisa el recipiente.',ETAPA:'Todavía falta un gesto. Revisa la fase.',
  OCUPADO:'Ese lugar ya está ocupado. Prueba otra celda.',REVISION:'Cambió la partida. Revisa antes de repetir.',
  EN_RUTA:'El pedido sigue en camino. Puedes volver al mesón.',DRENAJE:'Prepara el destino con salida de agua y sin agua en el plato.',
  HUMEDAD:'Revisa la humedad antes de continuar.',MEDIO:'Necesitas una mezcla compatible.',APORCA:'Para la papa necesitas un collar y 24 L de base.',
  GUARDADO:'No se pudo guardar en el navegador. Conservamos el último estado.',SIN_COPIA:'Aún no hay un respaldo anterior.',
  RETIRO:'Completa o reprograma el retiro acordado.',APERTURA:'Termina la recuperación y exhibe una planta sana.',
  INCOMPATIBLE:'Esa acción no es compatible. Revisa el destino o los materiales.'}
