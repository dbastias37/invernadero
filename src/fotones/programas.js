// Perfiles de equilibrio para la simulación. La dosis incluye cielo y lámpara.
import {porClave,comercial} from '../vivero/catalogo.js'
import {niveles,horario} from '../cultivo/luz.js'
export const etapas=['Germinación','Plántula','Vegetación','Floración','Tuberización','Fructificación']
export const tonos={frio:0xb5daff,calido:0xffab4c,mixto:0xffefd2,rosa:0xff91bc}
export const espectros=['frio','calido','mixto']
export const duracion=l=>(l.fin-l.inicio+24)%24||24
export const pad=n=>String(n).padStart(2,'0')
export const hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60)
export function perfil(p){
 const f=porClave.get(p?.clave)
 if(!f)return null
 const sol=comercial(f)?.luz,suave=sol==='indirecta'||sol==='sombra'
 const fruto=f.frutal||f.clave==='F030'||/fruto|baya|racimo|vaina/i.test(f.producto)
 const tuber=f.clave==='F019'||/tubérculo/i.test(f.producto)
 const flor=fruto||f.clave[0]==='O'||/flor/i.test(f.producto)
 const fase=p.edad<1?0:p.edad<3?1:p.edad<5?2:tuber?4:fruto&&p.edad>=6?5:flor?3:2
 const ideal=suave?10:fase===0?10:fase===1?14:fase===4?12:fase===3&&f.clave==='O001'?12:sol==='sol'?16:14
 const espectro=suave||fase===0?'mixto':fase<3?'frio':'calido'
 const consejo=['Comprueba la profundidad de siembra en el Herbario.','Mantén una luz suave sobre el brote.','Observa si se estiran los tallos.','Conserva el descanso de los botones.','Evita prolongar el día al formarse las papas.','Vigila el calor al madurar el fruto.'][fase]
 return {nombre:f.nombre,fase,ideal,espectro,consejo}
}
export function programa(l,plantas){
 const cultivos=l.celdas.map(k=>perfil(plantas?.[k]))
 const guia=cultivos.find(Boolean)
 const fase=guia?.fase??2,auto=l.equipo==='panel'
 const plan=auto&&l.plan?.[fase]
 const espectro=l.equipo==='hps'?(l.ampolleta==='mh'?'frio':'calido'):
  l.equipo==='pinza'?'rosa':auto?guia?.espectro||'mixto':l.espectro||'mixto'
 const inicio=plan?.inicio??l.inicio
 const fin=plan?(inicio+plan.horas)%24:l.fin
 const etapa=auto?fase:l.fase??fase
 const tono=auto?[0xffdfaf,0xbdb0ff,0x96ccff,0xff8dcc,0xffac76,0xff8273][fase]:tonos[espectro]
 const distintas=cultivos.some(p=>p&&p.nombre!==guia.nombre)
 const mezcla=cultivos.some(p=>p&&p!==guia&&(Math.abs(p.ideal-guia.ideal)>1||p.espectro!==guia.espectro))
 const rendimientos=cultivos.map(p=>!p||l.equipo==='panel'?1:espectro===p.espectro?1:espectro==='mixto'||espectro==='rosa'?.95:.79)
 return {...l,inicio,fin,espectro,etapa,tono,distintas,mezcla,guia,cultivos,rendimientos,aviso:l.celdas.some(k=>plantas?.[k]?.avisoLuz)}
}
export function lectura(l,h){
 const transcurrido=(h-l.inicio+24)%24,duracion=horario(l)[2],on=!!niveles[l.nivel]&&transcurrido<duracion
 const restante=niveles[l.nivel]?Math.ceil(60*(on?duracion-transcurrido:24-transcurrido)):0
 const revisar=l.guia&&(Math.abs(duracion-l.guia.ideal)>1||l.rendimientos.some(v=>v<.9)||l.etapa!==l.guia.fase)
 const estado=!niveles[l.nivel]?'Apagado':!on?'Descanso':l.mezcla?'Conflicto':!l.guia?'Sin cultivo':revisar||l.aviso?'Revisar':'Óptimo'
 return {hora:h,restante,estado,etapa:etapas[l.etapa],tono:l.tono,sodio:l.espectro==='calido',on}
}
