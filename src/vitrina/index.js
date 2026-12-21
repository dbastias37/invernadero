import {detalleCultivo} from '../vivero/detalle.js'
import {transicion} from '../vivero/transicion.js'
import * as T from 'three'
import {fichas} from '../estudio/fichas.js'
import {cultivos} from '../estudio/cultivos.js'
import {planta} from '../estudio/botanica.js'
import {tejer} from '../estudio/plantas100.js'
import {crearRaiz} from '../estudio/herbario.js'
import {Malla, azar, limpiar, v} from '../estudio/malla.js'

const catalogo = new Map([...fichas,...cultivos].map(f=>[f.id,f]))
// El puesto de cada venta se conserva al guardar. Repartimos flores, aromáticas
// y follaje entre los dos ventanales, sin reordenarlos al vender un ejemplar.
const tienda = ['surco','arcilla-2','arcilla-0','marron-2','marron-0','pliegue']
const meson = ['vivero-0','vivero-1','vivero-2','vivero-3','almaciguero','almaciguero']

const respaldo = ['marron-1','arcilla-1','cacao-0']
const celdas = [1,2,9,10,4,7]
// Una bandeja física, dos sistemas de cultivo. Compartir estos índices con
// el notebook evita que se ocupen dos veces los mismos alvéolos.
export const reservados = new Set([...tienda,...meson.slice(0,4),...respaldo,...celdas.map(k=>'celda-'+k)])

function sustrato(grupo,radio,humedo,bandeja,semilla){
 const m=new Malla(2), r=i=>azar(semilla,i)
 const suelo=humedo?0x402822:0x704732
 const borde=a=>bandeja?radio/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))):radio
 m.banda(5,32,(u,a,j,i)=>{
  const d=borde(a)*u, h=.003*(r(i*32+j)-.46)*u-.003*u*u
  m.punto(v(Math.sin(a)*d,h,Math.cos(a)*d),suelo,.78+r(500+j+32*i)*.55)
 })
 for(let i=0;i<44;i++){
  const a=i*2.39996, d=(.12+.74*Math.sqrt(r(i+71)))*borde(a)
  const t=(.017+.035*r(i+174))*radio
  m.huevo(v(Math.sin(a)*d,-.001,Math.cos(a)*d),t*1.3,t*.9,t,i%8?0x925d3e:0xe0c7a4)
 }
 m.montar(grupo,'Sustrato')
}

function etiqueta(grupo,nombre,radio,cultivando,bandeja,anchoMaceta){
 // Los marbetes se leen desde el pasillo. Al girar una maceta viajan con ella.
 if(typeof document==='undefined')return
 const papel=document.createElement('canvas')
 papel.width=384;papel.height=128
 const c=papel.getContext('2d')
 c.fillStyle=cultivando?'#f9e1a1':'#fff3cf'
 c.fillRect(0,0,384,128)
 c.strokeStyle='#936938';c.lineWidth=4;c.strokeRect(7,7,370,114)
 c.fillStyle='#214639';c.font='bold 48px Georgia, serif'
 c.textAlign='center';c.textBaseline='middle'
 c.fillText(nombre.split(' o ')[0],192,66,338)
 const map=new T.CanvasTexture(papel)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const ancho=bandeja?.071:Math.min(radio*1.32,.118)
 const letrero=new T.Mesh(new T.PlaneGeometry(ancho,ancho/3),new T.MeshStandardMaterial({map,side:T.DoubleSide}))
 const soporte=new T.Group()
 const r=anchoMaceta/2
 const anclaje=bandeja?[v(.032,-.005,0),v(.041,.052,0)]:[
  v(radio*.91,-.004,0),v(radio*.98,.011,0),v(r+.002,.012,0),v(r+.006,-.023,0)]
 const hilo=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(anclaje),12,.0017,5),new T.MeshStandardMaterial({color:0xc6874e}))
 letrero.rotation.set(0,Math.PI/2,0);letrero.rotateX(bandeja?-.48:-.16)
 letrero.position.set(bandeja?.046:r+.011,bandeja?.05:-.027,0)
 if(bandeja)soporte.rotation.y=-Math.PI/2
 soporte.add(hilo,letrero);grupo.add(soporte)
}

const colgantes=new Set(['x050','x051','x052','x091','x100','o098','o099','o100'])
function modelar(ficha,pose,semillaVisual,variante=0){
 const lod=1
 const f={pose,semillaVisual,variante,cultivar:variante,corte:false,lod,recorrido:true}
 const copa=new T.Group()
 if(ficha.familia!=null){
  // La vitrina sólo necesita los órganos aéreos. Se conservan las mismas
  // inserciones y los mismos frutos que genera el visor de detalle.
  const {m,parte}=tejer(ficha,pose,variante,lod,semillaVisual)
  m.montar(copa,ficha.nombre);parte.montar(copa,ficha.producto)
 }else if(fichas.includes(ficha))planta(copa,ficha,f)
 else copa.add(crearRaiz(ficha,f).raiz)
 if(ficha.clave==='O101'){
  // El tutor está detrás del tallo, junto a los zarcillos del esqueje.
  const tutor=new T.Mesh(new T.CylinderGeometry(.0027,.0031,.46,8),new T.MeshStandardMaterial({color:0xb3894e}))
  tutor.geometry.translate(.011,.23,-.048);tutor.name='Tutor de pasiflora'
  copa.add(tutor)
  copa.rotation.y=-Math.PI*.23
 }
 const limites=new T.Box3()
 copa.traverse(n=>{
  if(!n.isMesh)return
  const {geometry:geo}=n, pos=geo.attributes.position
  // Las raíces de los modelos antiguos comparten malla con sus hojas. El
  // corte del banco se conserva allí, en la tienda quedan dentro del sustrato.
  const conservaCaida=colgantes.has(ficha.id)
  const ids=geo.index.array, visibles=[]
  for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],c=ids[i+2]
   if(conservaCaida||Math.max(pos.getY(a),pos.getY(b),pos.getY(c))>=-.001)visibles.push(a,b,c)
  }
  if(visibles.length!==ids.length)geo.setIndex(visibles)
  const punto=v()
  for(let i=0;i<pos.count;i++){
   punto.fromBufferAttribute(pos,i)
   if(conservaCaida||punto.y>=0)limites.expandByPoint(punto)
   else if(punto.y<-.003)pos.setY(i,-.003)
  }
  n.material.emissive.setHex(0x0b1206)
  n.material.emissiveIntensity=.35
 })
 return {copa,limites}
}

// El jugador puede colocar un tiesto vacío en una balda baja antes de
// sembrar. El trasplante se ajusta al espacio libre de ese apoyo.
function alturaDisponible(o){
 let libres=Infinity, base=0
 for(let p=o;p.parent;p=p.parent){
  const soporte=p.parent.shelves[p.level]
  if(soporte)libres=Math.min(libres,soporte.clear-base)
  base+=p.node.position.y
 }
 return libres
}

function montar(o,registro,ficha,pedido,venta=false){
 const {id,especie,fase,dias,diasTotal,regada,puesto}=registro
 const bandeja=o.type==='bandeja', listo=fase==='listo'||!pedido
 const progreso=listo?1:Math.max(0,1-dias/Math.max(1,diasTotal))
 const pose=listo?(ficha.clave==='O101'?6.55:6.92):progreso===0?0:1.56+4.68*progreso
 const semilla=registro.semillaVisual??Math.floor(azar(registro.planta??id,especie)*999999)
 const raiz=new T.Group()
 raiz.name=ficha.nombre
 raiz.userData={id,especie,fase:pedido?fase:'vitrina',pose,semillaVisual:semilla,variante:registro.variante||0}
 const radio=bandeja?.039:o.w*(o.type==='pliegue'?.414:.447)
 raiz.position.y=(o.bodyH??o.h)-.009
 if(bandeja){
  const celda=celdas[puesto]
  raiz.position.x=(celda%4-1.5)*.089
  raiz.position.z=(Math.floor(celda/4)-1)*.089
 }
 if(ficha.clave==='X096'){
  // Esta epífita se sostiene sobre corcho, no requiere tierra.
  const corcho=new T.Mesh(new T.DodecahedronGeometry(radio*.95,1),new T.MeshStandardMaterial({color:0x997451,roughness:1}))
  corcho.name='Soporte de corcho';corcho.scale.y=.32;corcho.position.y=-radio*.25
  raiz.add(corcho)
 }else sustrato(raiz,radio,regada,bandeja,semilla)
 if(!venta)etiqueta(raiz,ficha.nombre,radio,!listo,bandeja,o.w)
 let altura=.069, copa
 if(pose>0){
  const modelo=modelar(ficha,pose,semilla,registro.variante)
  copa=modelo.copa
  const {min,max}=modelo.limites
  if(!modelo.limites.isEmpty()){
   const extension=Math.max(max.x,max.z,-min.x,-min.z,.001)
   const radioMax=venta?.177:pedido?(bandeja?(puesto<4?.042:.085):.116):[.259,.113,.171,.145,.164,.311][puesto]
   const tope=Math.min(venta?.375:pedido?.39:.72,alturaDisponible(o)-raiz.position.y-.006)
   // Las guías colgantes pueden bajar por la pared exterior del tiesto sin
   // atravesar el estante. Mantener la curvatura original de cada hoja.
   const caida=min.y<0?(raiz.position.y-.004)/-min.y:Infinity
   const escala=Math.min(pedido?1.1:1.65,radioMax/extension,Math.max(.01,tope)/max.y,caida)
   copa.scale.setScalar(escala)
   altura=Math.max(altura,max.y*escala+.005)
   raiz.add(copa)
  }else{limpiar(copa);copa=null}
 }
 o.node.add(raiz)
 return {o,raiz,copa,detalle:copa&&!venta?detalleCultivo(copa):null,offset:semilla%31,datos:{...raiz.userData,nombre:ficha.nombre,altura:raiz.position.y+altura}}
}

// El cliente se lleva la misma especie y variante en un tiesto de vivero.
// Cada entrega posee sus recursos, así el barrio puede retirarla al salir.
export function plantarVenta(especie,id){
 const ficha=catalogo.get(especie)
 if(!ficha)throw new RangeError('Especie desconocida · '+especie)
 const node=new T.Group(), m=new Malla(1)
 node.name='Entrega · '+ficha.nombre
 const perfil=[[0,0],[.071,0],[.094,.141],[.1,.143],[.1,.165],[.098,.17],[.089,.17],[.089,.16],[0,.155]]
 m.banda(perfil.length-1,28,(_,a,j,i)=>{
  const [radio,alto]=perfil[i]
  m.punto(v(Math.sin(a)*radio,alto,Math.cos(a)*radio),i>2&&i<7?0xe08a55:0xb3502d,.86+.13*alto/.17)
 })
 m.montar(node,'Maceta de greda')
 const registro=typeof id==='object'&&id?{...id,especie}:{especie,id}
 montar({node,w:.2,h:.17,type:'greda'},registro,ficha,false,true)
 return node
}

export function crearVitrina(scene,objects){
 const vistas=new Map(), apoyos=new Map()
 let tiempo=0
 function quitar(id,vista){
  vista.raiz.removeFromParent()
  limpiar(vista.raiz)
  vistas.delete(id)
 }
 function actualizar(estado){
  const presentes=new Set()
  // Si antes de la siembra habían apilado macetas, elegir una celda
  // disponible del almácigo. Nunca cubrir el tiesto superior con tierra.
  const tapadas=new Set([...objects.values()].map(o=>o.parent).filter(Boolean))
  const usadas=new Set()
  if(estado?.restaurada){
   for(const pedido of [false,true]){
    const lista=pedido?estado.pedidos:estado.stock
    for(const registro of lista??[]){
     if(!pedido&&registro.origen==='vivero')continue
     if(pedido&&!['cultivo','listo'].includes(registro.fase))continue
     const {id,especie,puesto,fase,dias,regada}=registro
     const ficha=catalogo.get(especie)
     let o=objects.get((pedido?meson:tienda)[puesto])
     if(tapadas.has(o)){
      if(pedido)o=objects.get('almaciguero')
      else o=respaldo.map(k=>objects.get(k))
       .find(p=>p&&!tapadas.has(p)&&!usadas.has(p))
     }
     if(!o||!ficha)continue
     usadas.add(o)
     presentes.add(id)
     const firma=[especie,puesto,fase,dias,regada].join('/')
     const previa=vistas.get(id)
     if(previa?.firma===firma&&previa.o===o)continue
     const vista=montar(o,registro,ficha,pedido)
     if(previa&&pedido&&vista.copa&&previa.o===o&&previa.datos.pose!==vista.datos.pose)
      vista.animar=transicion(previa.copa,vista.copa,3.2)
     if(previa)quitar(id,previa)
     vistas.set(id,{...vista,firma})
    }
   }
  }
  for(const [id,vista] of vistas)if(!presentes.has(id))quitar(id,vista)
  // Una maceta con tierra deja de aceptar macetas apiladas. Liberar el
  // apoyo al entregar, incluso cuando el recipiente está en las manos.
  for(const [o,balda] of apoyos){o.shelves=balda;delete o.cultivo}
  apoyos.clear()
  for(const {o,datos} of vistas.values()){
   if(!apoyos.has(o)){
    apoyos.set(o,o.shelves);o.shelves=[];o.cultivo={...datos}
   }else{
    o.cultivo.nombre+=' · '+datos.nombre
    o.cultivo.altura=Math.max(o.cultivo.altura,datos.altura)
   }
  }
 }
 function paso(dt,quieto=false){
  if(!quieto)tiempo+=dt
  for(const vista of vistas.values()){
   const {copa,offset}=vista
   if(vista.animar?.(dt))vista.animar=null
   if(!copa)continue
   copa.rotation.z=Math.sin(tiempo*1.1+offset)*.006+Math.sin(tiempo*.73)*.002
  }
 }
 return {actualizar,paso,detalle(camara){for(const v of vistas.values())v.detalle?.(camara)},destruir(){actualizar(null)}}
}
