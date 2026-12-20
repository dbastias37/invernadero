import {catalogo,coste,codigo} from '../vivero/catalogo.js'
import {fichaMercado,nivelMercado} from '../ventas/fichas.js'

// Precio de apertura con despacho incluido. El primer saco habilita los 10 L
// que el motor reserva al crear la partida. Solo una recarga suma otros 10 L.
export const productos=[
 ['meson','Mesón plegable',169000,'Negro mate · 120 × 60 cm','Invernadero, frente al escritorio'],
 ['bandeja','Bandeja de almácigos',2490,'12 celdas · 3 × 4','Sobre el mesón negro'],
 ['tierra','Sustrato de almácigo',9990,'Miga de Monte · 10 L','Repisa del fondo, abajo a la izquierda'],
 ['kit','Kit para cajón',125220,'Tablas, clavos y martillo','Cajón al centro · martillo en el escritorio'],
 ['cuadro','Cuadro botánico',8990,'Lámina con marco de madera','Soporte de útiles junto a la puerta de servicio'],
 ['adorno','Repisa con jarrón',5490,'Cerámica de taller · para colgar','Soporte de útiles junto a la puerta de servicio']
].map(([id,nombre,precio,detalle,donde])=>({id,nombre,precio,detalle,donde}))
export const discos={id:'discos',nombre:'Discos de turba',precio:3000,detalle:'12 unidades · Solo añade agua',donde:'Repisa del fondo, arriba al centro'}
const iniciales=productos.slice(0,2)
export const listo=c=>iniciales.every(p=>c[p.id])&&!!(c.tierra||c.discos)
export const disponible=(p,c)=>p.id==='tierra'||p.id==='discos'||!c[p.id]||!!p.clave
export const filtrar=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function semillas(estado,busqueda='',v={}){
 const texto=filtrar(busqueda),nivel=nivelMercado(estado)
 return catalogo.filter(f=>filtrar([f.nombre,f.latin,f.clave,f.grupo,...f.formas].join(' ')).includes(texto))
 .map(f=>{
  const variante=v[f.clave]||0,n=fichaMercado(f.clave)?.nivel||1
  return {id:codigo(f.clave,variante),nombre:f.nombre,clave:f.clave,precio:coste(f,variante),
   variante,formas:f.formas,detalle:f.formas[variante]+' · '+(f.sobre?f.unidades+' semillas':f.inicio),donde:f.zona||f.grupo,
   nivel:n,bloqueada:n>nivel}
 }).sort((a,b)=>a.nivel-b.nivel)
}
export function presupuesto(c,seleccion){
 const costo=seleccion.reduce((n,f)=>n+f.precio,0)
 const medio=c.tierra||c.discos||seleccion.some(q=>q.id==='tierra'||q.id==='discos')
 const reserva=iniciales.filter(p=>!c[p.id]&&!seleccion.some(q=>q.id===p.id)).reduce((n,p)=>n+p.precio,medio?0:discos.precio)
 return {costo,reserva}
}
// El carrito solo contiene referencias ya validadas del catálogo. Cada línea
// tiene su propia transacción. Un conflicto deja pendientes solo las no pagadas.
export function pagar(ctx,carro){
 const estado=ctx.juego.leer(),c=ctx.datos.compras
 const {costo,reserva}=presupuesto(c,carro)
 if(!carro.length)return 'Agrega un producto al pedido.'
 if(costo+reserva>estado.saldo)return reserva?'Guarda saldo para el mesón, la bandeja y el sustrato.':'No alcanza el saldo del local.'
 if(carro.some(p=>p.bloqueada||!disponible(p,c)))return 'Revisa los artículos del pedido.'
 const nota=ctx.datos.prologo,registro=nota.recibos??=[]
 while(carro.length){
  const p=carro[0]
  const r=p.clave?ctx.viveroAccion({tipo:'comprar',clave:p.clave,variante:p.variante}):
   p.id==='tierra'&&c.tierra?ctx.viveroAccion({tipo:'sustrato'}):ctx.comprar(p.id,p.precio)
  if(!r.ok)return r.mensaje
  registro.unshift({nombre:p.nombre,precio:p.precio,dia:estado.dia,donde:p.clave?'Repisa del fondo · nivel medio':p.donde})
  registro.length=Math.min(32,registro.length)
  carro.shift()
  ctx.guardar()
 }
 return ''
}
