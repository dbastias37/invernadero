import {traducir} from '../idioma/texto.js'
import vajilla from '../cafe/miniaturas.json' with {type:'json'}
import bonsais from '../bonsai/miniaturas.json' with {type:'json'}
import temporadas from './temporadas.webp'
import paisaje from './jardin.webp'
import vitrina from './vitrina.json' with {type:'json'}
import miniaturas from '../riego/miniaturas.json' with {type:'json'}
import {porId} from '../bancales/catalogo.js'
import {peso} from '../vivero/catalogo.js'
import {nivelMercado} from '../ventas/fichas.js'
import {escena,condiciones,incluye,sello} from './promociones.js'

const fotos={...vitrina,...miniaturas,...bonsais,cafetera:vajilla.cafetera}
const ink={
 bonsai:'M3 17h18l-2 4H5zM11 17c7-6-5-5 2-11M12 12l6-3M11 12 6 9M7 10c-7 2-6-6 1-5 1-5 10-4 10 0 7 1 5 7-1 5M6 22v-1m12 1v-1',
 truck:'M2 18h2m4 0h8m4 0h2v-6l-4-5h-4M2 13V5h12v13M1 9h7M1 12h4 M8 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0m12 0a2 2 0 1 0-4 0 2 2 0 1 0 4 0M15 12h6',
 menu:'M3 5h18M3 12h18M3 19h18',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 box:'M3 7 12 2l9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5V13',
 heart:'M12 21 4 13C-3 6 6 0 11 5l1 1 1-1c5-5 14 1 7 8Z',
 cart:'M2 3h2.5L8 16h11l3-10H5.5M9.5 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0m10 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 slider:'M2 6h4m4 0h12M2 18h12m4 0h4M2 12h10m4 0h6M6 4v4h4V4ZM12 10v4h4v-4ZM14 16v4h4v-4Z',
 right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
 star:'M12 2 15 8.4l7 .9-5.1 4.9 1.3 7L12 18l-6.2 3.2 1.3-7L2 9.3l7-.9Z',
 sprout:'M12 21v-7C12 8 15 4 22 4c0 6-3 10-10 10M12 17C5 17 2 13 2 8c6 0 10 3 10 9M7 21h10',
 pot:'M3 6h18v4H3zm2 4 2 11h10l2-11M7 4l1-2m4 2V1m4 3-1-2',
 garden:'M2 13h20l-1 8H3l-1-8Zm1 4h18M6 13V8c-4 0-4-4-4-4 3 0 4 1 4 4 0-4 4-4 4-4 0 3-2 4-4 4Zm11 0V8c-4 0-5-4-5-4 3 0 5 1 5 4 0-5 5-5 5-5 0 3-2 5-5 5Z',
 hanging:'M12 5a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 0 1 12 5ZM5 14l7-9 7 9m-15 0h16v1a8 7 0 0 1-16 0zm8-9v9m-4 0 4 7 4-7',
 soil:'M6 3h12l-1 4 3 12q0 2-2 2H6q-2 0-2-2L7 7 6 3zm1 4h10m-7 10c-2-4 0-6 5-6 0 4-1 6-5 6Zm0 0-1 1',
 care:'M4 21V9h11v12H4zM6 9V5h7v4M7 5V2h8l4 2M9.5 12v6m-3-3h6M18 8l2 3m1-5 2 1',
 light:'M9 18h6m-5 3h4M8 15C8 13 5 12 5 8a7 7 0 0 1 14 0c0 4-3 5-3 7M12 15v-5m-2-2 2 2 2-2',
 harvest:'M2 11h20l-3 10H5L2 11zm4 0 5-8m7 8-5-8M8 14l1 4m3-4v4m4-4-1 4',
 tools:'m5 3 3 3-2 2-3-3C1 9 5 12 9 11l9 10a2 2 0 0 0 3-3L11 9c1-4-2-8-6-6ZM14 7l4-4h3v3l-4 4M8 14l-5 5 2 2 5-5',
 works:'M2 21V9l10-7 10 7v12H2ZM2 10h20M8 10v11m8-11v11m-8-11 4-8 4 8',
 close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 check:'m4 12 5 5L20 6',down:'m5 9 7 7 7-7',compare:'M3 7h17l-4-4m5 14H4l4 4',wallet:'M21 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h16V8m0 4h-6v4h6',
 rotate:'M19 17c-2 1-4 2-7 2C6 19 2 16 2 12s4-7 10-7 10 3 10 7m0-4v5l-5-1M12 2v20',
 info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM12 11v5m0-9v.3',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',tag:'M3 3h9l10 10-9 9L3 12V3zm5 5h.1'
}

const tinta='#134635',suave='#ecf4ee',gris='#566c61',borde='#d5e1d9',blanco='#fff',rojo='#ac431e'
const secciones=['Destacados','Semillas','Maceteros','Jardineras','Aéreas','Insumos','Cuidados','Iluminación','Cosecha','Equipos','Obras','Bonsáis']
const iconos=['star','sprout','pot','garden','hanging','soil','care','light','harvest','tools','works','bonsai']
export function referencia(q){
 const mac=porId.get(q.id.slice(7))
 return q.clave|| (mac?mac.tipo+mac.v:q.id==='maceta.cacao.9u'?'cacao9':
 q.categoria==='Aéreas'?'a'+q.i:q.categoria==='Jardineras'?(q.maceta!=null?'j'+q.maceta:'p'+q.panel):
 q.id.replace(/\.[2-5]$/,'.1'))
}
export function escaparate({b,caja,zona,sobre,invalidar,ir,ver,buscar,cesta,agregar,falta,guardar,favorito}){
 const cache=new Map(),trazos=new Map()
 function imagen(k,x,y,w,h,recortar=false,fila=-1){
  if(k!=='portada'&&k!=='temporadas'&&!fotos[k])return
  let f=cache.get(k)
  if(!f){
   f=new Image();f.decoding='async';f.onload=invalidar
   f.src=k==='portada'?paisaje:k==='temporadas'?temporadas:'data:image/webp;base64,'+fotos[k]
   if(cache.size>=52)cache.delete(cache.keys().next().value)
  }
  cache.delete(k);cache.set(k,f)
  if(!f.naturalWidth)return
  if(fila>=0){
   const alto=f.naturalWidth*h/w
   b.drawImage(f,0,(fila+.5)*f.naturalHeight/3-alto/2,f.naturalWidth,alto,x,y,w,h)
   return
  }
  const z=(recortar?Math.max:Math.min)(w/f.naturalWidth,h/f.naturalHeight)
  const ancho=f.naturalWidth*z,alto=f.naturalHeight*z
  b.drawImage(f,x+(w-ancho)/2,y+(h-alto)*.54,ancho,alto)
 }
 function txt(s,x,y,n=18,c=tinta,w=1000,align='left',peso=700,serif=false,literal=false){
  b.fillStyle=c;b.textAlign=align;b.textBaseline='middle'
  b.font=peso+' '+n+'px '+(serif?'JardinHoja,Georgia,serif':'DMInvernadero,Arial,sans-serif')
  b.fillText(literal?s:traducir(s),x,y,w)
 }
 function icono(k,x,y,n=24,c=tinta,relleno=false){
  b.save();b.translate(x-n/2,y-n/2);b.scale(n/24,n/24)
  b.strokeStyle=b.fillStyle=c;b.lineWidth=1.7;b.lineJoin=b.lineCap='round'
  if(!trazos.has(k))trazos.set(k,new Path2D(ink[k]))
  const camino=trazos.get(k)
  if(relleno)b.fill(camino)
  b.stroke(camino);b.restore()
 }
 function accion(id,label,x,y,w,h,fn,primario=false){
  const foco=sobre()===id
  caja(x,y,w,h,tinta,h/2)
  if(!primario&&!foco)caja(x+1.6,y+1.6,w-3.2,h-3.2,blanco,h/2)
  if(foco&&primario)caja(x,y,w,h,'#27694e',h/2)
  txt(label,x+w/2,y+h/2+1,18,primario||foco?blanco:tinta,w-20,'center')
  zona(id,x,y,w,h,fn)
 }
 function cabecera(e,{busqueda,buscando,n,sec}){
  caja(0,0,1260,750,'#f6f8f5');caja(0,0,1260,144,blanco)
  caja(0,0,1260,29,tinta);icono('truck',35,14,20,blanco)
  txt('Q-Express   ·   Despacho a tu florería',55,15,16,blanco,387)
  txt('Día '+e.dia+'     |     Nivel '+nivelMercado(e)+'     |     Saldo '+peso(e.saldo),1233,15,17,blanco,600,'right')
  b.save();b.translate(20,43);b.scale(.83,.83);b.lineWidth=4;b.strokeStyle=tinta;b.lineJoin='round'
  b.stroke(new Path2D('M3 22 24 4 48 22 M9 18V39H42V18'))
  b.fillStyle=tinta;b.fill(new Path2D('M25 35Q13 35 13 23 25 23 25 35'))
  b.fillStyle='#d65e2f';b.fill(new Path2D('M26 30Q26 15 38 15 38 30 26 30'));b.restore()
  txt('Casa',67,63,31,tinta,75,'left',700,true,true);txt('&',140,63,31,'#d65e2f',26,'left',700,true)
  txt('Jardín',166,63,31,tinta,102,'left',700,true,true)
  zona('portada',12,32,265,62,()=>ir('Destacados'))
  caja(279,39,437,47,buscando||sobre()==='buscar'?tinta:borde,24)
  caja(281,41,433,43,'#fbfcfa',23)
  txt(buscando?busqueda+' ▏':busqueda||'Buscar semillas, macetas y más',299,63,18,buscando?tinta:gris,353,'left',400,false,buscando||!!busqueda)
  caja(670,43,39,39,tinta,20);icono('search',690,62,22,blanco)
  zona('buscar',279,39,437,47,buscar)
  ;[['Entregas','box',728,172,'Mis pedidos'],['Bodega','tools',903,126,'Bodega'],['Favoritos','heart',1031,48,''],['Cesta','cart',1080,166,'Cesta ('+n+')']].forEach(([k,ic,x,w,t])=>{
   if(sobre()===k||sec===k)caja(x,40,w,45,suave,21)
   icono(ic,x+23,62,25)
   txt(t,x+43,64,18,tinta,w-49>0?w-49:1)
   zona(k,x,37,w,52,k==='Cesta'?cesta:()=>ir(k))
  })
  caja(0,96,1260,1,borde)
  secciones.forEach((k,i)=>{
   const w=1240/secciones.length,x=10+i*w,activo=sec===k
   if(sobre()==='cat'+i||activo)caja(x,99,w,41,suave,6)
   icono(iconos[i],x+w/2,108,20)
   txt(k,x+w/2,131,16,tinta,w-5,'center')
   if(activo)caja(x+6,140,w-12,4,tinta,2)
   zona('cat'+i,x,98,w,46,()=>ir(k))
  })
 }
 function tarjeta(q,i,x,y,h,promos){
  const k=referencia(q),of=promos.find(p=>incluye(p,q)),w=234
  const fav=favorito(k),activo=sobre()==='ficha'+i,marca='fav'+i
  const precio=q.precio,rebaja=of?.min===1?Math.round(precio*of.pct/100):0
  caja(x,y,w,h,activo?tinta:borde,13);caja(x+1.5,y+1.5,w-3,h-3,blanco,12)
  const alto=h-137
  imagen(k,x+8,y+6,w-16,alto)
  if(of){
   caja(x+10,y+11,85,26,'#fae8d9',5)
   txt(sello(of),x+52,y+25,16,rojo,77,'center')
  }
  zona('ficha'+i,x,y,w,h,()=>ver(q))
  caja(x+w-43,y+6,37,37,sobre()===marca?suave:blanco,18)
  icono('heart',x+w-24,y+24,23,fav?rojo:tinta,fav)
  zona(marca,x+w-47,y,47,49,()=>guardar(k))
  txt(q.nombre,x+13,y+h-116,19,'#20362a',w-26)
  txt(q.formas?q.formas[q.variante]+' · '+q.detalle.split(' · ').at(-1):q.breve||q.detalle?.split(' · ')[0]||q.categoria,x+13,y+h-91,16,gris,w-24,'left',400)
  txt(peso(precio-rebaja),x+13,y+h-66,23,'#20362a',115)
  if(rebaja){
   txt(peso(precio),x+w-16,y+h-66,16,gris,90,'right',400)
   const l=Math.min(90,b.measureText(peso(precio)).width);caja(x+w-16-l,y+h-67,l,1.6,gris)
  }
  const multi=q.formas?.length>1||['Jardineras','Aéreas','Maceteros'].includes(q.categoria)
  const texto=falta(q)?(q.bloqueada&&q.nivel?'Ver requisito':'Ver ficha'):multi?'Ver opciones':'＋  Agregar'
  accion('sumar'+i,texto,x+12,y+h-46,w-24,36,()=>multi||falta(q)?ver(q):agregar(q))
 }
 function banner(qs,p){
  const y=157,h=191
  b.save();b.beginPath();b.roundRect(20,y,1220,h,15);b.clip()
  caja(20,y,1220,h,'#f3dec0')
  const {fila,puntos}=escena(p)
  imagen(fila<0?'portada':'temporadas',20,y,1220,h,true,fila)
  const g=b.createLinearGradient(250,0,620,0)
  g.addColorStop(0,'#f5dfbcaa');g.addColorStop(1,'#f5dfbc00')
  b.fillStyle=g;b.fillRect(20,y,600,h)
  b.restore()
  icono('sun',61,184,21,rojo);txt('OFERTA DEL DÍA    ·    '+p.alcance.toUpperCase(),82,185,16,rojo,411)
  txt(p.titulo,50,226,44,tinta,462,'left',700,true)
  txt(p.etiqueta,52,266,21,tinta,454,'left',400)
  accion('hoy','Ver promoción    →',51,289,211,43,()=>ir('Hoy'),true)
  for(const [sku,px,py] of puntos){
   const ref=sku==='greda'?'greda0':sku,x=20+12.2*px,cy=y+h*py/100
   const q=qs.find(q=>referencia(q)===ref)
   if(!q)continue
   const id='punto'+ref,foco=sobre()===id
   caja(x-20,cy-20,40,40,'#ffffff66',20);caja(x-15,cy-15,30,30,foco?tinta:blanco,15)
   icono('plus',x,cy,23,foco?blanco:tinta)
   zona(id,x-22,cy-22,44,44,()=>ver(q))
   if(foco){
    const precio=q.precio,promo=incluye(p,q)&&p.min===1
    caja(x-139,cy-61,278,37,blanco,7)
    txt(q.nombre+' · '+peso(precio-(promo?Math.round(precio*p.pct/100):0)),x,cy-42,18,tinta,258,'center')
   }
  }
 }
 function catalogo({grupoBonsai,cambiarGrupo,sec,lista,todos,offset,promos,girar,kit,trio,ordenar,filtro,orden,anterior}){
  const [hoy,semana]=promos,portada=sec==='Destacados',promo=sec==='Hoy'?hoy:sec==='Semana'?semana:null
  caja(0,145,1260,605,blanco)
  if(portada)banner(todos,hoy)
  const y=portada?380:181,paso=portada?5:10
  if(portada){
   txt('Destacados de la semana',22,y,27,tinta,343)
   accion('semana',semana.titulo+'   ·   '+sello(semana)+'    →',383,y-20,393,40,()=>ir('Semana'))
   txt('Ver todo',1020,y,19,tinta,95)
   zona('todos',996,y-22,115,44,()=>ir('Todo'))
  }else{
   accion('atras','‹ Volver',20,y-20,107,39,anterior)
   txt(promo?promo.titulo:sec,145,y,25,tinta,305)
   if(sec==='Bonsáis'){
    ;['Todo','Plantones','Preformados','Macetas','Materiales'].forEach((etiqueta,i)=>{
     accion('bonsai'+i,etiqueta,285+i*139,y-19,133,38,()=>cambiarGrupo(i),grupoBonsai===i)
    })
   }else if(promo)txt(condiciones(promo),461,y,17,rojo,545)
   else{
    accion('orden',orden,486,y-19,210,38,()=>ordenar(1))
    accion('filtrar',filtro,708,y-19,218,38,()=>ordenar(2))
   }
  }
  for(const d of [-1,1]){
   const x=d<0?1125:1186
   if(lista.length>paso)accion('girar'+d,d<0?'←':'→',x,y-20,48,40,()=>girar(d))
  }
  if(!portada)txt(lista.length?' '+(offset+1)+'–'+Math.min(offset+paso,lista.length)+' / '+lista.length:'0',1111,y,17,gris,100,'right')
  if(!lista.length)txt(sec==='Favoritos'?'Guarda un producto con el corazón para verlo aquí.':'Sin resultados para estos filtros.',630,405,27,gris,800,'center')
  tarjetas(lista,offset,portada,promos)
  caja(0,707,1260,43,suave)
  if(sec==='Bonsáis')txt('Abre la caja y elige el árbol en la rueda. Colócalo y pulsa E.',21,729,17,tinta,566)
  else if(!kit){
   txt('Primera siembra',22,729,18)
   accion('trio','A   Con sustrato',193,711,185,35,()=>trio())
   accion('discos','D   Con discos',390,711,180,35,()=>trio(true))
  }else txt('Q-Express   ·   Un reparto diario',22,729,17)
  txt('Oferta del día',700,729,17,rojo,175,'center')
  zona('diaria',600,708,200,42,()=>ir('Hoy'))
  txt('Esta semana    ·    Días '+semana.desde+' a '+semana.hasta+'   →',1230,729,18,tinta,388,'right')
  zona('semanal',830,708,415,42,()=>ir('Semana'))
 }
 function tarjetas(lista,offset,portada,promos,indices){
  const n=Math.min(lista.length-offset,portada?5:10)
  for(let i=0;i<n;i++){
   if(indices&&!indices.has(i))continue
   tarjeta(lista[offset+i],i,20+(i%5)*246,portada?410:211+Math.floor(i/5)*248,portada?268:238,promos)
  }
 }
 return {cabecera,catalogo,tarjetas,accion,txt,icono,imagen}
}

