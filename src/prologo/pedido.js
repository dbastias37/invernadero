import {ingles,chino} from '../idioma/texto.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {catalogo,coste,codigo} from '../vivero/catalogo.js'
import {fichaMercado,nivelMercado} from '../ventas/fichas.js'

import {insumos} from '../huerto/insumos.js'
export const limitePedido=8
export const productos=[
 ['meson','Mesón plegable',169000,'Negro mate · 120 × 60 cm','Plano para instalar en el invernadero'],
 ['bandeja','Bandeja de almácigos',2490,'12 celdas · 3 × 4','Sobre el mesón negro'],
 ['tierra','Sustrato de almácigo',9990,'Miga de Monte · Uso ilimitado','Repisa del fondo, abajo a la izquierda'],
 ['kit','Kit para cajón',125220,'Tablas, clavos y martillo','Plano del cajón · martillo en el escritorio'],
 ['cuadro','Cuadro botánico',8990,'Lámina con marco de madera','Soporte de útiles junto a la puerta de servicio'],
 ['adorno','Jarrón de sobremesa',5490,'Cerámica de taller · base de madera','Soporte de útiles junto a la puerta de servicio'],
 ...Object.entries(insumos).map(([id,f])=>[id,f.titulo,f.precio,f.detalle+' · Saco reutilizable','Rueda · Siembra'])
].map(([id,nombre,precio,detalle,donde])=>({id,nombre,precio,detalle,donde}))
export const discos={id:'discos',nombre:'Discos de turba',precio:3000,detalle:'12 unidades · Solo añade agua',donde:'Repisa del fondo, arriba al centro'}
const iniciales=productos.slice(0,2)
export const listo=c=>iniciales.every(p=>c[p.id])&&!!(c.tierra||c.discos)
export const disponible=(p,c)=>p.id==='tierra'||p.id==='discos'||p.extra&&!p.unico||!c[p.id]||!!p.clave
export const filtrar=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const indice=new WeakMap()
function coincide(f,texto){
 if(!texto)return true
 if(!indice.has(f))indice.set(f,filtrar([f.nombre,f.latin,f.clave,f.grupo,...f.formas,ingles(f.nombre),ingles(f.grupo),...f.formas.map(ingles),chino(f.nombre),chino(f.grupo),...f.formas.map(chino)].join(' ')))
 return indice.get(f).includes(texto)
}
export function semillas(estado,busqueda='',v={},inventario=false){
 const texto=filtrar(busqueda),nivel=nivelMercado(estado)
 return catalogo.filter(f=>(inventario||incluyeEspecie(f.clave))&&coincide(f,texto))
 .map(f=>{
  const variante=v[f.clave]||0,n=fichaMercado(f.clave).nivel
  return {id:codigo(f.clave,variante),nombre:f.nombre,clave:f.clave,precio:coste(f,variante),
   variante,formas:f.formas,detalle:f.formas[variante]+' · '+(f.sobre?f.unidades+' semillas':f.inicio),donde:f.zona||f.grupo,
   nivel:n,bloqueada:n>nivel||!incluyeEspecie(f.clave),razon:!incluyeEspecie(f.clave)?'Disponible en el juego completo.':''}
 }).sort((a,b)=>a.nivel-b.nivel)
}
export function presupuesto(c,seleccion){
 const costo=seleccion.reduce((n,f)=>n+f.precio,0)
 const medio=c.tierra||c.discos||seleccion.some(q=>q.id==='tierra'||q.id==='discos')
 const reserva=iniciales.filter(p=>!c[p.id]&&!seleccion.some(q=>q.id===p.id)).reduce((n,p)=>n+p.precio,medio?0:discos.precio)
 return {costo,reserva}
}
// La operación reserva todos los renglones y cobra una sola vez. Hasta abrir
// la caja, el material despachado queda en tránsito, separado de la bodega.
export function pagar(ctx,carro,totalMostrado){
 if(!carro.length)return 'Agrega un producto al pedido.'
 ctx.guardar()
 const revision=ctx.juego.leer().revision
 const lineas=carro.map(({id,precio,clave,variante})=>({id,precio,clave,variante}))
 const r=ctx.juego.accion('encargarInsumos',{revision,lineas,totalMostrado})
 if(!r.ok)return r.mensaje
 const {compras,prologo}=ctx.juego.leer().mundo
 Object.assign(ctx.datos.compras,compras)
 ctx.datos.prologo.recibos=structuredClone(prologo?.recibos||[])
 ctx.ultimoPedido='Pedido confirmado. Puedes seguir comprando. '+r.mensaje
 carro.length=0
 ctx.guardar()
 return ''
}
