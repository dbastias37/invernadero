// El reloj de la campaña avanza una hora cada 120 s. La bomba entrega
// mililitros por segundo de simulación y por salida abierta.
import {porClave} from '../vivero/catalogo.js'
import {reserva} from '../huerto/medio.js'
import {house} from '../level.js'

export const kits=[
 {nivel:1,sku:'salud.goteo',precio:89990,nombre:'Tambor de goteo',radio:5,
  detalle:'Tambor de acero con ruedas y goteros curvos. Conecta a mano o en un radio de 5 m. Llave de paso sin temporizador.'},
 {nivel:2,sku:'salud.presion',precio:169990,nombre:'Carro de presión',radio:9,
  detalle:'Reemplaza el tambor. Programa el horario y el caudal. Extiende la línea aérea de latón o usa goteros a ras de tierra. Alcance de 9 m.'},
 {nivel:3,sku:'salud.cortina',precio:299990,nombre:'Cortina inteligente',radio:Infinity,
  detalle:'Reemplaza el carro. Red de techo con sensores por cultivo, horario, caudal y cuatro formas de lluvia y bruma. Cubre el invernadero.'}
]
export const patrones={rocio:['Rocío',.55],bruma:['Bruma matinal',.32],lluvia:['Lluvia',1],llovizna:['Llovizna',.73]}
export const caudales=[3,6,9,12,18,24]
export const base={x:12.77,z:7.15}
export const kitDe=s=>kits[(s.cuidados?.red?.nivel||1)-1]||kits[0]
export function nuevaRed(nivel){
 return {nivel,cercanas:true,seleccion:{},...(nivel>1?{inicio:7,horas:1,caudal:9,
  ...(nivel===2?{aereo:true}:{automatico:true,patron:'bruma'})}:{})}
}
const inicial=nuevaRed(1)
export const redDe=s=>s.cuidados?.red||inicial
export const modo=r=>r.nivel===3?r.patron:r.aereo?'presion':'gota'
export const caudal=r=>r.nivel===1?11:r.caudal*(patrones[modo(r)]?.[1]??1)
export function instalar(s,kit){
 const t=s.cuidados,anterior=t.red
 s.riego=true;t.abierto=false
 t.red=nuevaRed(kit.nivel)
 if(anterior){
  t.red.cercanas=anterior.cercanas
  t.red.seleccion=anterior.seleccion
  if(anterior.nivel===2)for(const k of ['inicio','horas','caudal'])t.red[k]=anterior[k]
 }
}
export function configurar(s,o){
 if(!s.riego)return {error:'Instala primero el equipo de riego.'}
 const r=redDe(s)
 let cambio
 if(o.accion==='conexion'){
  const p=s.plantas[o.lugar]
  if(!p||p.id!==o.id)return {error:'El cultivo cambió de lugar.'}
  const seleccion={...r.seleccion}
  if(seleccion[p.lugar]===p.id)delete seleccion[p.lugar]
  else seleccion[p.lugar]=p.id
  cambio={seleccion}
 }else if(o.accion==='tender'){
  if(typeof o.cercanas!=='boolean')return {error:'Revisa el tendido.'}
  cambio={cercanas:o.cercanas,seleccion:{}}
 }else{
  const {inicio,horas,caudal,aereo,automatico,patron}=o
  if(r.nivel===1||!Number.isInteger(inicio)||inicio<0||inicio>23||!Number.isInteger(horas)||horas<1||horas>24||
    !caudales.includes(caudal)||(r.nivel===2?(typeof aereo!=='boolean'||automatico!=null||patron!=null):
     typeof automatico!=='boolean'||!Object.hasOwn(patrones,patron)))
   return {error:'Revisa el nivel, horario y caudal.'}
  cambio={inicio,horas,caudal,...(r.nivel===2?{aereo}:{automatico,patron})}
 }
 s.cuidados.red={...r,...cambio}
 return {mensaje:o.accion==='conexion'?(elegida(s.cuidados.red,s.plantas[o.lugar])?'Salida conectada.':'Salida retirada.'):
  o.accion==='tender'?(o.cercanas?'Tendido automático.':'Red recogida. Elige las plantas.'):'Programa de riego guardado.'}
}
// Las excepciones pertenecen a una planta en su plaza. Al vender o
// trasplantar, el ejemplar que la sustituye no hereda su selección.
export const elegida=(r,p)=>r.cercanas!==(r.seleccion[p.lugar]===p.id)
export function impedimento(r,p,pos,bomba=base,modulos=house.modulosIniciales){
 if(!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.z)||pos.moviendo||p.muerta||p.recogida?.paso===2)return 'Cultivo no disponible'
 if(pos.x<house.x||pos.x>house.x+house.largoModuloX*modulos||pos.z<0||pos.z>house.fondoZ)return 'Fuera del invernadero'
 if(modo(r)==='gota'&&porClave.get(p.clave)?.aerea)return 'Requiere riego aéreo'
 const radio=kits[r.nivel-1].radio
 if(Math.hypot(pos.x-bomba.x,pos.z-bomba.z)>radio)return 'Fuera de alcance · '+radio+' m'
 return ''
}
export function horario(r,h){
 return r.nivel===1||r.automatico||((h-r.inicio)%24+24)%24<r.horas
}
// Integrar la parte activa de cada intervalo, incluso al dormir, viajar
// o recuperar un guardado cuya simulación cruza la medianoche.
export function duracion(r,h,seg){
 if(r.nivel===1||r.automatico||r.horas===24)return seg
 const acumulado=x=>Math.floor(x/24)*r.horas+Math.min(r.horas,((x%24)+24)%24)
 const a=h-r.inicio
 return Math.max(0,Math.min(seg,120*(acumulado(a+seg/120)-acumulado(a))))
}
export function margen(p){
 const [a,b]=porClave.get(p.clave).humedad
 if(!p.acompanante)return [a,b]
 const [c,d]=porClave.get(p.acompanante.clave).humedad
 return [Math.max(a,c),Math.min(b,d)]
}
export function meta(p){
 const [a,b]=margen(p)
 return a+(b-a)*.64
}
export function demanda(r,p){
 if(!r.automatico)return p.agua<100
 const [a,b]=margen(p)
 return p.agua<(p.cuidados?.reponiendo?meta(p):a+(b-a)*.38)
}
export function regar(r,p,seg){
 if(!seg||!demanda(r,p))return 0
 const tope=r.automatico?meta(p):100,ml=reserva(p.lugar)
 const volumen=Math.min(ml*(tope-p.agua)/100,caudal(r)*seg)
 if(volumen<=0)return 0
 p.agua=Math.min(tope,p.agua+volumen*100/ml)
 if(p.acompanante)p.acompanante.agua=p.agua
 if(p.cuidados)p.cuidados.reponiendo=!!r.automatico&&p.agua<tope-1e-7
 return volumen
}
export function distribuir(s,mundo,seg,hora){
 const t=s.cuidados
 if(!s.riego||!t?.abierto)return
 const r=redDe(s),dt=duracion(r,hora??8,seg)
 if(dt<=0)return
 const bomba=mundo?.cuidados?.bomba||base
 for(const p of Object.values(s.plantas)){
  // En partidas antiguas el sector todavía no tiene coordenadas.
  const pos=p.pos||mundo?.fotones?.mapa?.[p.lugar]||(!t.red?base:null)
  if(!elegida(r,p)||impedimento(r,p,pos,bomba,mundo?.expansion?.modulos)||
    mundo?.cuidados?.observacion?.id===p.id)continue
  const anterior=p.agua,ml=regar(r,p,dt)
  if(ml>0){
   t.ml=(t.ml||0)+ml
   if(p.cuidados)Object.assign(p.cuidados,{anterior,goteo:s.segundos})
  }
 }
}
