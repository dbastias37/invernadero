import {especies,banda,limitar} from './especies.js'
import {clave,humedad,secar} from './medio.js'
import {sanidad,fichaVisual} from './sanidad.js'
import {luz,hora,iluminar,corte} from './luz.js'

export function velocidad(p,factores){
  if(p.espera||p.enMano||p.final||p.salud<=0)return 0
  return p.vigor*Math.min(...Object.values(factores))*(.4+.006*p.salud)*p.ajusteTrasplante
}
export function factores(p,m,f){
  const nutrientes=['N','P','K','micro','ph'].map(k=>banda(m[k],f[k]))
  if(p.problemas.maleza&&!p.problemas.maleza.tratado)nutrientes.push(.78)
  const luz=f.luz?Math.min(banda(p.dli,f.luz),limitar(p.oscuridadH/f.oscuridadH),
    limitar(2-p.ppfd/f.pico)):1
  return {agua:banda(100*humedad(m),f.humedad),luz,temperatura:banda(m.temp,f.temp),
    nutricion:Math.min(...nutrientes),aire:banda(m.aire,f.aire)}
}
function salud(p,m,seg,t,emitir){
  const malas=Math.max(1-p.factor,...Object.values(p.problemas).map(s=>s.severidad/100))
  const previo=p.estres
  p.estres=limitar(previo+seg*(malas>.05?malas/12:-.12),0,100)
  for(const nivel of [25,55,80])if(previo<nivel&&p.estres>=nivel)
    emitir('riesgo_detectado',{id:p.id,nivel,causa:p.limitante},t)
  if(p.estres>=55)p.salud=Math.max(1,p.salud-seg*.025)
  if(p.estres===0){
    p.salud=Math.min(100,p.salud+seg*.05)
    p.ajusteTrasplante=Math.min(1,p.ajusteTrasplante+seg/900)
  }
}
export function entrar(p,indice,t,seg){
  const f=especies[p.especie].fases[indice]
  p.fase=f.nombre;p.indice=indice;p.metaSeg=seg??f.seg;p.enFase=0;p.progreso01=0
  p.espera=null;p.esperaSeg=0
  p.organos.push({tipo:f.nombre,nace:p.desarrolloSeg,duracion:p.metaSeg})
  p.historial.push({seg:t,texto:f.nombre})
}
function crecer(p,m,t,dt,protegida,emitir){
  const e=especies[p.especie]
  while(dt>1e-8){
    const f=e.fases[p.indice]
    const fs=factores(p,m,f)
    p.factor=Math.min(...Object.values(fs))
    p.limitante=p.factor>=1?null:Object.keys(fs).find(k=>fs[k]===p.factor)
    const v=velocidad(p,fs)
    const s=v?Math.min(dt,(p.metaSeg-p.enFase)/v):dt
    p.edadSeg+=s
    if(p.espera)p.esperaSeg+=s
    const avance=v*s
    p.desarrolloSeg+=avance;p.enFase+=avance;p.progreso01=limitar(p.enFase/p.metaSeg)
    for(const k of ['N','P','K','micro'])m[k]=Math.max(0,m[k]-avance*f[k][1]/12000)
    if(!protegida)salud(p,m,s,t+s,emitir)
    dt-=s;t+=s
    if(!v||p.enFase+1e-8<p.metaSeg)break
    p.progreso01=1
    if(!p.viable){
      p.final=true;p.fase='sin_germinar';p.espera='resembrar'
    }else if(f.pausa){
      p.fase=p.espera=f.pausa;p.esperaSeg=0
      if(p.espera==='apta_venta')p.venta='sin_exhibir'
    }else entrar(p,p.indice+1,t)
    if(p.espera)p.historial.push({seg:t,texto:p.fase})
    emitir('fase_lista',{id:p.id,fase:p.fase},t)
    if(p.final)break
  }
}
export function refrescar(c){
  for(const p of Object.values(c.plantas)){
    const m=p.enMano?.bola??c.medios[clave(p.ubicacion)]
    if(m&&!p.final)p.humedad01=humedad(m)
    p.sintomas=fichaVisual(p).sintomas
  }
}
function mensaje(p){
  if(p.cuarentena)return {id:p.id,texto:especies[p.especie].nombre+' sigue en observación. Revisa el envés.'}
  const estado={lista_para_cajon:'ya puede ir al cajón',lista_para_enmacetar:'espera que elijas su destino',
    lista_cosecha:'está lista para cosechar',apta_venta:'ya tiene raíces en su macetero'}
  return {id:p.id,texto:especies[p.especie].nombre+' '+(p.enMano?'sigue en tu mano. Asienta el cepellón':
    estado[p.espera]??'sigue en '+p.fase)+'.'}
}
export function avanzar(c,x,sede,ausencia,emitir){
  const utc=x.ahoraUTC??x.utcMs
  if(utc!=null)validarFecha(utc)
  if(ausencia)validarFecha(utc)
  const retroceso=utc!=null&&utc<c.ultimoUTC
  const intervalo=ausencia?Math.max(0,(utc-(c.ultimoUTC??utc))/1000):x.segundos??x.dtSeg??0
  if(!Number.isFinite(intervalo)||intervalo<0||(!ausencia&&intervalo>28800))throw Error('INTERVALO')
  const duracion=Math.min(28800,intervalo)
  if(utc!=null)c.ultimoUTC=Math.max(c.ultimoUTC??0,utc)
  const fin=c.seg+duracion
  const enLugar=new Map(Object.values(c.plantas).filter(p=>!p.final&&!p.enMano).map(p=>[clave(p.ubicacion),p]))
  const medios=Object.entries(c.medios)
  const manos=Object.values(c.plantas).filter(p=>p.enMano)
  const protegida=ausencia||x.inactiva===true
  c.activosPorSede??={}
  c.activo=c.activosPorSede[sede]??(Object.keys(c.activosPorSede).length?0:c.activo)
  while(c.seg<fin-1e-8){
    const t=c.seg
    const paso=protegida&&[...enLugar.values()].every(p=>p.espera||p.final)?30:1
    const seg=Math.min(fin-t,corte(t,c.luces),paso,protegida?Infinity:300-c.activo%300)
    const {porCelda,kWh}=iluminar(c.luces,hora(t+seg/2),seg)
    c.kWh+=kWh
    for(const [id,m] of medios){
      const p=enLugar.get(id),descanso=protegida||m.ubicacion.sede!==sede
      if(p&&!p.final){
        luz(p,m,t,seg,porCelda[id]||0)
        crecer(p,m,t,seg,descanso,emitir)
      }
      secar(c,m,p,seg,descanso)
    }
    for(const p of manos){p.edadSeg+=seg;p.esperaSeg+=seg}
    c.seg=t+seg
    if(!protegida){
      c.activo+=seg
      if(c.activo%300<1e-8){c.activo=Math.round(c.activo);sanidad(c,sede,emitir)}
    }
  }
  c.seg=fin
  c.activosPorSede[sede]=c.activo
  if(ausencia){
    const lista=Object.values(c.plantas).filter(p=>!p.final&&p.ubicacion.sede===sede)
      .sort((a,b)=>Number(!!b.espera)-Number(!!a.espera)||(a.id<b.id?-1:a.id>b.id?1:0))
    c.resumen=lista.slice(0,2).map(mensaje)
    if(!lista.length)c.resumen.push({texto:'Puedes preparar la primera celda del almácigo.'})
    c.resumen.push({texto:retroceso?'Cambió la hora del equipo. Conservamos tu último registro.':
      'Revisa la regadera. Quedan '+Math.floor(c.depositos.regadera.agua)+' mL.'})
    emitir('ausencia_calculada',{segundos:duracion,ultimoUTC:c.ultimoUTC,retroceso,resumen:c.resumen},fin)
  }
}
function validarFecha(n){if(!Number.isSafeInteger(n)||n<0)throw Error('FECHA')}
