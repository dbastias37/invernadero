import {abreBonsais,nivelFinal} from '../album/progreso.js'
import {catalogoBonsai} from '../bonsai/catalogo.js'
import {equiposCompost} from '../obras/compostaje.js'
import {incluyeMaceta} from '../demo/catalogo.js'
import {estadoEnvio,proximo} from '../proveedor/reparto.js'
import {ofertasFeria} from '../feria/catalogo.js'
import {macetas,maxBancales} from '../bancales/catalogo.js'
import {BANCAL,cotizacion,valido} from '../bancales/planos.js'
import {equipos as instalaciones} from '../expansion/tienda.js'
import {equipos as cosecha} from '../cosechas/tienda.js'

export const pendiente=(e,id)=>(e.envios||[]).some(q=>!q.recibido&&q.items.some(t=>t.id===id))
export const plazo=p=>{
 if(p.id==='kit')return 0
 if(p.id.startsWith('ampliacion.'))return 60*(4+2*Number(p.id.split('.')[1]))
 if(p.id.startsWith('techo.')||p.id.startsWith('mejora.sombra.'))return 360
 if(p.id==='bancal.medida')return 120
 if(p.clave||p.id==='tierra'||p.id==='discos')return 60
 return p.id.startsWith('maceta.')||p.id==='cuadro'||p.id==='adorno'?120:180
}
export function listado(e,inventario=false){
 const c=e.mundo?.compras||{},opciones=[],juego='maceta.cacao.9u'
 const grupos=new Map()
 for(const p of macetas){
  const key=p.tipo+'-'+p.v
  if(!grupos.has(key))grupos.set(key,[])
  grupos.get(key).push(p)
 }
 for(const grupo of grupos.values()){
  const p=grupo.find(p=>!c['maceta.'+p.id]&&!pendiente(e,'maceta.'+p.id))||grupo[0]
  const incluida=incluyeMaceta(p)
  if(!inventario&&!incluida)continue
  const ml=p.ml||[1000,3000,6000][p.v]
  const tam=p.ml?ml/1000+' L':'Ø '+Math.round(p.w*100)+' cm'
  const id='maceta.'+p.id
  opciones.push({id,nombre:p.nombre+' · '+tam,precio:p.precio,categoria:'Maceteros',modelo:'macetero.'+p.tipo+'.'+ml+'ml',
   detalle:p.tipo==='trenza'?'Funda decorativa para una maceta':p.tipo==='pliegue'&&p.ml===1500?'Para dos rosetas compatibles':'Altura '+Math.round(100*p.h)+' cm · Drenaje inferior',
   donde:'Al fondo del invernadero, junto al vidrio',unico:true,bloqueada:!incluida||!!c[id]||p.tipo==='cacao'&&pendiente(e,juego),razon:incluida?'Sin más espacio para este tamaño.':'Disponible en el juego completo.'})
 }
 opciones.push({id:juego,nombre:'Cacao · Juego de 9',precio:9990,categoria:'Maceteros',modelo:'macetero.cacao.9u',unico:true,
  bloqueada:macetas.some(p=>p.tipo==='cacao'&&(c['maceta.'+p.id]||pendiente(e,'maceta.'+p.id))),razon:'Ya tienes macetas de esta serie.',
  donde:'Al fondo del invernadero, junto al vidrio',detalle:'Nueve recipientes de un litro'})
 opciones.push(...equiposCompost(e))
 const b=e.mundo?.trazado
 if(valido(b,BANCAL)&&!b.entregado&&!e.vivero.kitPagado){
  const m=e.vivero.medio
  const kit=cotizacion(e,BANCAL,b)
  if(kit)opciones.unshift({id:'bancal.medida',nombre:'Bancal a medida · '+b.w+' × '+b.d,categoria:'Obras',precio:kit.total,
   unico:true,bloqueada:!kit.amplia&&m?.bancales?.length>=maxBancales,razon:'No quedan espacios para bancales nuevos.',
   detalle:kit.n+' celdas · '+kit.sacos+' sacos de mezcla · Fijaciones',donde:'Trazado del invernadero',modelo:'kit.cajon.'+Math.min(b.w,b.d)+'x'+Math.max(b.w,b.d)})
 }
 const abierto=abreBonsais(e.pegatinas)
 const resultado=[...opciones,...instalaciones(e),...cosecha(e),...ofertasFeria(e)]
 return resultado.map(p=>{
  const otroTecho=p.id.startsWith('techo.')&&e.envios?.some(q=>!q.recibido&&q.items.some(t=>t.id.startsWith('techo.')&&t.id.split('.').at(-1)===p.id.split('.').at(-1)))
  const viaja=otroTecho||pendiente(e,p.id),tiene=p.unico&&!!c[p.id]
  const razon=viaja?'Pedido en camino':tiene?'Instalado en esta sucursal':p.bloqueada?p.motivo||p.razon||'Pendiente de requisitos':''
  return {...p,maximo:p.maximo||1,categoria:p.categoria||'Equipos',bloqueada:!!razon,razon,plazo:plazo(p)/60+' min',extra:true}
 }).concat(catalogoBonsai.map(q=>q.joven===undefined?q:{...q,nivel:nivelFinal,
  bloqueada:!abierto,razon:abierto?'':'Madura una planta de nivel 6.'}))
}
export const ofertas=(ctx,inventario=false)=>listado(ctx.juego.leer(),inventario)
export function historial(ctx){
 const e=ctx.juego.leer()
 const fin=proximo(e)
 const presentes=(e.envios||[]).slice().reverse().flatMap(q=>{
  const tiempo=Math.max(0,Math.ceil(fin-e.tiempo))
  const estado=estadoEnvio(e,q)
  return q.items.map(p=>({...p,estado,dia:q.dia,donde:q.cata?(q.ubicacion||q.recibido?'Desde '+q.origen+' · Mesón negro':'Desde '+q.origen+' · Vereda de la tienda'):q.devuelto?'Reembolso completo · Casa&Jardín':q.recibido?p.donde:'Q-Express · Frente a la tienda',
   restante:tiempo&&estado==='En preparación'?Math.floor(tiempo/60)+' min '+String(tiempo%60).padStart(2,'0')+' s':''}))
 })
 return presentes.concat((ctx.datos.prologo.recibos||[]).map(p=>({...p,estado:'Recibido',restante:''})))
}
