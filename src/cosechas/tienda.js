// Una compra se cobra en Rama y Clavo. Abrir el envío acredita la pieza
// y el montaje posterior solo la conecta al puesto físico de este local.
import {exigir} from '../logistica/base.js'

export const precios={lavable:69990,balanza:29990,collar:3490}
const fichas={
 collar:['Collar de aporca','Marco de 15 cm · Añade 24 L por papa. El primer collar viene en el kit de cajón.','En el cajón con papa establecida'],
 lavable:['Módulo lavable','Acero y grifería · Enjuaga las cosechas aptas para la feria.','Extremo del mostrador, junto a la caja'],
 balanza:['Balanza de cosecha','Plato metálico · Pesa el lote lavado y permite cerrar la funda.','Sobre el módulo lavable del mostrador']
}
const compras=e=>(e.campana||e).mundo?.compras||{}
export function libres(e){
 const c=compras(e),s=e.vivero,m=s.medio
 const inicial=c.kit||m?.kit===6||m?.bancales?.some(b=>b.paso===6)?1:0
 const usados=Object.values(s.plantas).filter(p=>p.collar).length
 return Math.max(0,inicial+(c.collar||0)-usados)
}
export function equipos(e){
 const c=compras(e),instalado=e.vivero?.preparacion||{},venta=(e.campana||e).ventas
 return Object.entries(fichas).map(([id,[nombre,detalle,donde]])=>{
  const unico=id!=='collar'
  const razon=!unico?'':instalado[id]?'Ya está instalado.':c[id]?'Listo para montar.':
   !venta?'Haz tu primera venta de planta viva.':''
  return {id,nombre,precio:precios[id],detalle,donde,categoria:'Cosecha',bloqueada:!!razon,razon,unico}
 })
}
export function recibirEquipo(e,sku){
 const f=equipos(e).find(v=>v.id===sku)
 exigir(f&&!f.bloqueada,'ETAPA',f?.razon||'Revisa el equipo de cosecha.')
 const mundo=e.campana.mundo??={}
 const c=mundo.compras??={}
 c[sku]=(c[sku]||0)+1
 return f.nombre+' · '+f.donde
}
