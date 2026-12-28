import {enCasa} from './encuentro.js'
import {asiento,exigir} from '../logistica/base.js'

export const articulos=[
 ['atun','Comida','Atún en trocitos',950,'Lata de 85 g',1],
 ['crema','Comida','Churu de salmón',1450,'Dos tubos de 14 g',2],
 ['pollo','Comida','Croquetas de pollo',2600,'Bolsa de 400 g',5],
 ['nido','Camas','Nido de muselina',5800,'Pétalo · Borde acolchado'],
 ['junco','Camas','Canasto de junco',7900,'Miel · Cojín de lino'],
 ['mar','Pelotas','Marea',1150,'Goma · Franjas marinas'],
 ['tenis','Pelotas','Limón',1350,'Fieltro · Costura doble'],
 ['lazo','Accesorios','Rosita de satén',1800,'Cinta rosa con perla'],
 ['medalla','Accesorios','Medallita',2900,'Collar verde y latón grabado']
].map(([id,tipo,nombre,precio,detalle,unidad])=>({id,tipo,nombre,precio,detalle,unidad,slot:tipo==='Accesorios'?id:tipo}))

export function tiendaAmiga(ctx,{id,modo}){
 const a=ctx.e.campana,q=articulos.find(p=>p.id===id)
 exigir(enCasa(a)&&q,'ETAPA','Recibe a Amiga en la florería para comprarle algo.')
 const {stock,uso}=a.mascotas??={stock:{},uso:{}}
 if(modo==='comprar'){
  exigir(q.unidad||!stock[id],'DUPLICADO','Ya lo tienes.')
  if(a.fisica){
   const sku='mascota.'+id,envios=a.envios??=[],numero=ctx.c.opId
   exigir(q.unidad||!envios.some(b=>!b.recibido&&b.items.some(p=>p.id===sku)),'DUPLICADO','Ya está en camino.')
   asiento(ctx,'mascotas',-q.precio,sku)
   envios.push({numero,dia:a.dia,llega:ctx.e.reloj.cultivoSeg+60,paso:0,
    items:[{id:sku,numero,nombre:q.nombre,precio:q.precio,donde:'Colección de Amiga'}]})
   return a.reparto?.dia===a.dia?'Q-Express · Mañana en la vereda.':'Q-Express · Próximo reparto en la vereda.'
  }
  asiento(ctx,'mascotas',-q.precio,id)
  stock[id]=(stock[id]||0)+(q.unidad||1)
 }else{
  exigir(stock[id]>0,'STOCK','No quedan unidades.')
  if(modo==='servir'&&q.unidad){
   if(!--stock[id])delete uso.Comida
   return q.nombre
  }
  exigir(modo==='usar','ETAPA')
  if(uso[q.slot]===id){delete uso[q.slot];return 'Guardado en tu colección.'}
 }
 uso[q.slot]=id
 return q.unidad?'Seleccionado para la próxima comida.':'Amiga ya puede usarlo.'
}

export function recibirMascota(a,id){
 const q=articulos.find(q=>q.id===id),{stock,uso}=a.mascotas
 stock[id]=(stock[id]||0)+(q.unidad||1)
 uso[q.slot]=id
}
