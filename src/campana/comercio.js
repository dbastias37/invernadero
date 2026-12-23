import {incluyeEspecie} from '../demo/catalogo.js'
import {asiento,exigir,idNuevo,lugar} from '../logistica/base.js'
import {crearItem,alta,consumir} from '../logistica/stock.js'
import {labores,restaurar,encargar,exhibir,reservar,atender} from '../logistica/ventas.js'
import {catalogo,iniciales,porId} from './catalogo.js'
import {plantar} from './ciclo.js'

export const variedades=new Map(catalogo.map(f=>[f.id,{
 grupo:f.clave.startsWith('F')?'comestibles':'ornamentales',subgrupo:f.grupo,
 precioVivoCLP:f.precio,alternativaCLP:f.precio,pesoG:0
}]))
const puestos=[0,1,2,3,4,5]
function libre(lista){
 const puesto=puestos.find(i=>!lista.some(x=>x.puesto===i))
 exigir(puesto!==undefined,'SIN_ESPACIO','Ya están ocupados los seis lugares.')
 return puesto
}
export function reabrir(ctx,fisica=false){
 const {e}=ctx
 // La escritura incluye un juego de útiles y seis plantas recuperables.
 for(const material of ['limpieza','pintura','rodillo'])
  crearItem(ctx,'restauracion.'+material,lugar(e,'instalado'),0)
 for(const labor of labores)restaurar(ctx,{labor,milesimas:1000})
 if(!fisica)for(const especie of iniciales)ponerEnVitrina(ctx,{planta:idNuevo(e.logistica,'planta'),especie,costo:0})
 e.campana.restaurada=true
}
export function ponerEnVitrina(ctx,p){
 const {e}=ctx, ficha=porId.get(p.especie), {stock}=e.campana
 const puesto=p.cliente?p.puesto:libre(stock)
 const donde=p.cliente?lugar(e,'isla-1',{nivel:0,xMm:(puesto-2.5)*285,zMm:0}):
  lugar(e,puesto<3?'vitrina-1':'vitrina-2',{nivel:0,xMm:0,zMm:(puesto%3-1)*515})
 const base=crearItem(ctx,'macetero.greda.1000ml',donde,0)
 const id=p.planta,ubicacion=lugar(e,base.id,{columna:0,fila:0})
 const raiz=p.ciclo?.cultivo.plantas[id]
 exigir(!raiz||raiz.espera==='apta_venta','ETAPA')
 const m=p.ciclo?.cultivo.medios[[e.sede,'maceta-'+id,0,0].join('/')]
 base.celdas['0,0']={capacidadMl:1000,tierraMl:1000,mezcla:{[m?.medio||'base']:1000},
  aguaMl:Math.round(m?.agua??150),costoCLP:0}
 alta(ctx,{id,ubicacion,lote:p.lote||base.lote,sku:'planta.'+p.especie,especie:p.especie,tipo:'planta',
  cantidad:1,unidad:'u',medidasMm:[160,160,350],costoCLP:p.costo,semillaVisual:raiz?.semillaVisual??base.semillaVisual})
 e.cultivo.plantas[id]={id,especie:p.especie,ubicacion,aptaVenta:true,arraigada:true,salud:raiz?.salud??100,
  fase:'apta_venta',historial:raiz?.historial||[],humedad01:raiz?.humedad01??.5}
 exhibir(ctx,{id,precioCLP:ficha.precio,etiqueta:ficha.nombre})
 if(!p.cliente)stock.push({id,especie:p.especie,puesto})
}
export function pedir(ctx,f,cliente){
 const {e}=ctx, {pedidos,stock}=e.campana
 exigir(incluyeEspecie(f.clave),'ETAPA','Esta especie está disponible en el juego completo.')
 const puesto=libre(pedidos)
 if(!cliente)exigir(stock.length+pedidos.filter(p=>!p.cliente).length<6,'SIN_ESPACIO','Vende una planta para liberar un lugar en la vitrina.')
 const id=idNuevo(e.logistica,'pedido'), planta=idNuevo(e.logistica,'planta')
 let encargo=null
 if(cliente){
  encargar(ctx,{cliente:cliente.id,cantidad:1,especie:f.id,precioUnitarioCLP:f.precio})
  encargo=ctx.eventos.at(-1).datos.id
 }
 asiento(ctx,'material de cultivo',-f.costo,id)
 pedidos.push({id,planta,puesto,especie:f.id,precio:f.precio,costo:f.costo,cliente:cliente?.nombre??null,
  comprador:cliente?.id??null,encargo,diasTotal:f.dias,dias:f.dias,regada:false,fase:'en camino'})
}
export function recibir(ctx,p){
 const {e}=ctx, l=e.logistica
 const id=idNuevo(l,'insumo'), lote=idNuevo(l,'lote'), f=porId.get(p.especie)
 const sku=(f.inicio==='Semilla'?'semilla.':'propagulo.')+f.id
 l.lotes[lote]={id:lote,sku,especie:f.id,procedencia:p.id,inicial:1,unidad:'u'}
 alta(ctx,{id,lote,sku,tipo:'semilla',especie:f.id,unidad:'u',cantidad:1,costoCLP:p.costo,
  ubicacion:lugar(e,'bolsillo',{nivel:p.puesto})})
 Object.assign(p,{lote,insumo:id,fase:'recibido'})
}
export function sembrar(ctx,p){
 const {e}=ctx
 plantar(e,p,porId.get(p.especie))
 consumir(ctx,e.logistica.objetos[p.insumo],1,'u','siembra')
 p.fase='cultivo'
}
export function cobrar(ctx,id,cliente,encargo=null){
 reservar(ctx,{id,cliente,encargo})
 const reserva=ctx.eventos.at(-1).datos.id
 for(const tipo of ['retirar','vender','despedir'])
  atender({...ctx,c:{...ctx.c,tipo}},{reserva,cliente})
 const a=ctx.e.campana
 a.stock=a.stock.filter(item=>item.id!==id)
 a.ventas++
}
