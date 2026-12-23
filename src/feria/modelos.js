import {fruta,firmaFruta} from './cosecha2.js'
export {fruta}
import {lienzoImpreso,texturaImpresa} from '../impresion.js'
import {lineaRotulo} from '../rotulos.js'
import {T,contact,group,box,ball,beam,cyl,ring,tube,wood,green,ivory,copper,iron,pi,batch,sign,writing,standard,geom} from '../art.js'
import {peso} from '../vivero/catalogo.js'
import {ancho,fondo,alto,tonos,celda,balde,anguloBalde,etapas,repisas,inclinacion} from './catalogo.js'
import {etiqueta,tarifa,fase,kilos} from './producto.js'

const piezas=new Map()
function copiar(k,crear){
 if(!piezas.has(k)){
  const g=crear()
  g.traverse(o=>{if(o.isMesh)o.userData.compartido=true})
  piezas.set(k,g)
 }
 return piezas.get(k).clone()
}
function placa(g,x,y,z,w,h,texto,color=0x163c35){
 const p=group(g,x,y,z)
 box(p,color,0,0,0,w,h,.018,.006)
 sign(p,0,0,.01,w*.90,h*.84,0,writing(texto,'#fff0c8'))
 return p
}
export function canastilla(color){
 return copiar('caja-'+color,()=>{
  const g=new T.Group(),m=tonos[color][1],borde=new T.Color(m).multiplyScalar(.67).getHex()
  box(g,borde,0,.013,0,ancho-.02,.016,fondo-.02,.005)
  for(const s of [-1,1]){
   const largo=group(g,0,0,s*(fondo/2-.013)),corto=group(g,s*(ancho/2-.013),0,0)
   corto.rotation.y=pi/2*s
   for(const [lado,w,n] of [[largo,ancho,40],[corto,fondo,30]]){
    for(const y of [.03,.078,.123,.17])box(lado,y===.03?borde:m,0,y,0,w,y===.17?.02:.01,y===.17?.027:.014,.003)
    for(let j=1;j<n;j++){
     const x=(j/n-.5)*(w-.018)
     const asa=lado===corto&&Math.abs(x)<.079
     box(lado,m,x,asa?.06:.095,0,.008,asa?.075:.144,.011)
    }
    for(const t of [-1,1])for(const u of [.22,.39,.465]){
     box(lado,borde,w*u*t,.097,0,.019,.151,.024,.003)
     box(lado,m,w*u*t,.097,.012,.011,.151,.003)
    }
    if(lado===corto){
     box(lado,m,0,.114,0,.204,.044,.02,.004)
     box(lado,borde,0,.158,0,.19,.009,.022,.004)
    }else box(lado,m,0,.096,0,.13,.14,.019,.006)
   }
   for(const t of [-1,1]){
    box(g,m,s*(ancho/2-.018),.09,t*(fondo/2-.018),.036,alto,.036,.005)
    box(g,borde,s*.335,.008,t*.245,.062,.016,.054,.004)
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const x=(j-1.5)*.182,z=(i-1)*.182
   for(let k=-1;k<=1;k++)box(g,m,x+.042*k,.021,z,.015,.002,.13)
  }
  batch(g)
  for(const s of [-1,1]){
   const placa=group(g,0,.092,s*.296)
   placa.rotation.y=s===1?0:pi
   box(placa,ivory,0,0,0,.097,.064,.004,.002)
   sign(placa,0,0,.0024,.089,.059,0,writing('12','#264a3f'))
  }
  return g
 })
}
function presentar(g,us,modo){
 const clave=us.map(u=>(u.id||'')+':'+firmaFruta(u)).join('/')
 if(clave===g.userData.lista)return false
 g.userData.lista=clave;g.userData.alto=0;g.clear()
 for(const [i,u] of us.entries()){
  const a=fruta(u)
  if(u.id)a.userData.unidad=u.id
  if(modo==='balde'){
   const t=i*2.4,r=.049*Math.sqrt(i+.14)
   a.position.set(Math.cos(t)*r,.152+.008*Math.sin(i),Math.sin(t)*r)
   a.scale.setScalar(.86)
  }else if(modo==='bolsa'){
   if(i>=4)break
   a.position.set((i%2-.5)*.10,.184,((i>>1)-.5)*.072)
   a.scale.setScalar(.72)
  }else{
   const {x,z}=celda(i)
   a.position.set(x+.006*Math.sin(i),.022,z+.008*Math.cos(i))
   a.scale.setScalar(1.04+.02*((u.gramos||0)%3))
   // El encaje de la bandeja superior usa la altura real de cada pieza.
   const altura=a.children[0].geometry.boundingBox.max.y
   g.userData.alto=Math.max(g.userData.alto,a.position.y+a.scale.y*altura)
  }
  a.rotation.y=i*2.12
  g.add(a)
 }
 g.updateWorldMatrix(true,true)
 return true
}

// Una sola pasada para las doce sombras de apoyo. La matriz se actualiza al
// cambiar el contenido o al levantar/devolver una pieza, nunca por fotograma.
let plantilla
export function carga(g){
 const contenido=group(g)
 plantilla??=contact(new T.Group(),0,0,0,1,1,.68)
 const sombras=new T.InstancedMesh(plantilla.geometry,plantilla.material,12)
 sombras.name='Contacto de cosecha'
 sombras.userData.compartido=true
 sombras.raycast=()=>{}
 sombras.frustumCulled=false
 sombras.count=0
 g.add(sombras)
 const piso=new T.Object3D(),dim=new T.Vector3()
 function apoyo(){
  let i=0
  for(const p of contenido.children){
   if(!p.visible)continue
   p.children[0].geometry.boundingBox.getSize(dim)
   piso.position.copy(p.position);piso.position.y=.0226
   piso.rotation.set(-Math.PI/2,p.rotation.y,0,'YXZ')
   piso.scale.set(Math.min(.177,dim.x*1.47),Math.min(.177,dim.z*1.47),1)
   piso.updateMatrix()
   sombras.setMatrixAt(i++,piso.matrix)
  }
  sombras.count=i;sombras.instanceMatrix.needsUpdate=true
 }
 contenido.actualizarApoyo=apoyo
 return us=>{
  if(presentar(contenido,us,'caja'))apoyo()
  return contenido.userData.alto
 }
}
const cedro=wood(0xbb7948),claro=wood(0xe2ae70),oscuro=wood(0x794526),miel=wood(0xd39554)
function tonel(g){
 const a=group(g)
 for(let i=0;i<24;i++){
  const t=i*pi/12,tablon=group(a)
  tablon.rotation.y=t
  box(tablon,[cedro,oscuro,miel,cedro][i%4],0,.119,.224,.06,.252,.023,.003).rotation.x=.126
 }
 cyl(a,oscuro,0,.03,0,.209,.038,.195,24)
 for(const [y,r] of [[.043,.23],[.176,.244],[.226,.251]]){
  ring(a,iron,0,y,0,r,.012,24)
  for(let i=0;i<8;i++)ball(a,copper,(r+.01)*Math.cos(i*pi/4),y,(r+.01)*Math.sin(i*pi/4),.006,.006,.006,5)
 }
 ring(a,claro,0,.244,0,.238,.012,24)
 // Falso fondo extraíble, para que la fruta quede a la vista.
 cyl(a,oscuro,0,.14,0,.216,.025,.212,24)
 batch(a)
}
function pizarrin(g,x,y,z){
 const a=group(g,x,y,z)
 a.rotation.x=-.18
 box(a,claro,0,0,0,.41,.14,.024,.008)
 box(a,0x18392e,0,0,.011,.386,.121,.011,.004)
 const mapa=texturaImpresa(lienzoImpreso(512,154,1024))
 geom(a,new T.PlaneGeometry(.38,.115),standard(0xffffff,{map:mapa}),0,0,.018)
 let anterior
 return (us,espera)=>{
  const u=us?.[0],valor=(u?.clave||'')+'-'+espera+'-'+us?.some(t=>fase(t)===3)
  if(valor===anterior)return
  anterior=valor
  const b=mapa.image.getContext('2d')
  b.fillStyle='#18392e';b.fillRect(0,0,512,154)
  lineaRotulo(b,u?etiqueta(u.clave):espera,256,42,480,66,'#fff2cd')
  const precio=u?peso(tarifa(u.clave))+' / kg':'•  •  •'
  lineaRotulo(b,precio,256,113,468,58,us?.some(t=>fase(t)===3)?'#ff9971':'#f5ca67')
  mapa.needsUpdate=true
 }
}
function maderas(g){
 const a=group(g)
 for(let n=0;n<7;n++)for(const x of [-1,1]){
  box(a,n%2?claro:cedro,x*.114,.036+n*.052,0,.217,.05,1.01-n*.018,.003)
 }
 for(const z of [-.287,.287])box(a,green,0,.19,z,.466,.377,.049,.006)
 box(a,0x2b6293,0,.38,0,.325,.012,.36)
 for(let i=0;i<=4;i++)box(a,0xb3d5ee,0,.387,-.13+.055*i,.246,.002,.003)
 box(a,iron,.06,.414,.35,.165,.066,.105,.008)
 batch(a)
 placa(a,0,.204,.514,.391,.098,'Casa&Jardín')
 return a
}
export function exhibidor(tipo){
 const g=new T.Group(),cubos=tipo==='baldes',w=cubos?.593:.424,d=cubos?.364:.584
 const madera=maderas(g)
 // La zona de trabajo abarca las ranuras entre las tablas y no se
 // encoge con cada golpe. Así se puede completar el montaje sin reapuntar.
 const apoyo=box(g,new T.MeshBasicMaterial({visible:false}),0,.217,0,.54,.434,1.039)
 apoyo.castShadow=apoyo.receiveShadow=false
 const piezas=Array.from({length:4},()=>group(g))
 const [a,b,c,h]=piezas
 for(const s of [-1,1]){
  const x=w*s
  beam(a,cedro,[x,.032,-d],[x,1.46,-d],.074)
  beam(a,miel,[x,.032,d],[x,1.42,-d],.072)
  for(const z of [-d,d])box(a,iron,x,.042,z,.093,.083,.096,.013)
  box(a,claro,x,.222,0,.061,.066,d*2)
  for(const [y,z] of [[1.329,-d],[.246,d*.71],[.22,-d]])cyl(a,iron,x+.036*s,y,z,.014,.012,.014,8).rotation.z=pi/2
 }
 for(const y of [.22,.403,.749,1.115,1.357])box(b,y<.8?cedro:claro,0,y,-d,w*2,.065,.066,.005)
 beam(b,oscuro,[-w+.045,.17,-d+.05],[w-.045,1.24,-d+.05],.052,.038)
 for(const o of [a,b])batch(o)
 const carteles=[],llenos=[]
 if(cubos){
  for(let j=0;j<4;j++){
   const {x,y,z}=balde(j)
   const cuba=group(c,x,y,z)
   cuba.rotation.x=anguloBalde;cuba.userData.nivel=j
   tonel(cuba)
   llenos.push(group(cuba))
   const p=group(h);p.userData.nivel=j
   carteles.push(pizarrin(p,x,y-.102,z+.363))
  }
 }else{
  repisas.forEach(({y,z},i)=>{
   const tabla=group(c,0,y,z)
   tabla.rotation.x=inclinacion;tabla.userData.nivel=i
   box(tabla,0x363f3e,0,-.029,0,.887,.053,.638,.008)
   box(tabla,cedro,0,.011,.316,.904,.112,.04,.005)
   for(const s of [-1,1]){
    box(tabla,claro,.426*s,.013,0,.036,.081,.655,.006)
    box(tabla,oscuro,.384*s,-.083,0,.057,.067,.626,.003)
    cyl(tabla,iron,s*.39,.02,.341,.013,.015,.013,8).rotation.x=pi/2
   }
   batch(tabla)
   const p=group(h);p.userData.nivel=i
   carteles.push(pizarrin(p,0,y-.089,z+.348))
  })
 }
 for(const x of [-1,1])box(h,cedro,x*(w-.052),1.388,-d,.041,.344,.043)
 // Los caballetes asoman 37 mm. Dejar la placa por delante de ambos
 // para que las esquinas de los postes no tapen el título desde un lado.
 box(h,claro,0,1.477,-d+.021,w*2+.096,.208,.055,.023)
 placa(h,0,1.477,-d+.057,w*2+.048,.171,cubos?'Selección de la huerta':'Cosecha del día')
 for(const x of [-1,1])ball(h,copper,x*w,1.475,-d+.066,.009)
 // Bolsas de papel plegadas en el costado.
 const papel=group(h,w+.008,.82,d*.21)
 box(papel,green,0,0,0,.081,.189,.279,.008)
 for(let i=0;i<6;i++)box(papel,0xe1b477,-.029+.011*i,.122,0,.009,.184+i*.006,.237-i*.002,.003)
 batch(papel)
 function mostrar(paso,listas){
  apoyo.visible=madera.visible=paso<etapas.length
  madera.scale.y=paso<=0?1:1-.21*paso
  piezas.forEach((a,i)=>a.visible=i<paso)
  if(paso!==etapas.length)return
  carteles.forEach((actualizar,i)=>{
   const us=listas[i]
   actualizar(us,cubos?'A granel':us?'Bandeja':'Disponible')
   if(cubos)presentar(llenos[i],us||[],'balde')
  })
 }
 return {g,mostrar,piezas}
}
export function bolsaPapel(us=[],pesoNeto=0,total=0){
 const g=new T.Group(),funda=group(g)
 box(funda,0x915934,0,.008,0,.226,.014,.153)
 for(const lado of [-1,1]){
  box(funda,lado>0?0xd9a765:0xcf9857,0,.132,lado*.076,.228,.261,.004)
  box(funda,0xedc082,0,.25,lado*.078,.23,.024,.007,.003)
  for(const t of [-1,1])box(funda,0xbe8547,lado*.107,.13,t*.038,.006,.26,.081).rotation.y=.18*lado*t
  tube(funda,0xb07b48,[[-.062,.235,lado*.072],[-.05,.322,lado*.068],[0,.348,lado*.064],[.05,.322,lado*.068],[.062,.235,lado*.072]],.004,12)
 }
 box(funda,green,0,.13,.079,.166,.117,.004,.004)
 batch(funda)
 const a=group(g)
 presentar(a,us,'bolsa')
 sign(g,0,.155,.082,.153,.045,0,writing(pesoNeto?kilos(pesoNeto):'Invernadero','#fff1c7'))
 sign(g,0,.104,.082,.151,.043,0,writing(total?peso(total):'•  Feria  •','#f2c06c'))
 return g
}
export function muestraFeria(sku,llena){
 const [grupo,tipo]=sku.split('.'),us=(clave,n=12)=>Array.from({length:n},(_,i)=>({clave,vida:1,gramos:115+i,tipo:clave==='F001'?'hojas':'frutos'}))
 if(grupo==='cosechera'){
  const g=canastilla(tipo)
  if(llena)carga(g)(us('F030'))
  return g
 }
 const m=exhibidor(tipo)
 const listas=llena?['F079','F075','F001','F030'].map(k=>us(k)):[]
 m.mostrar(4,listas)
 if(llena&&tipo==='inclinado')repisas.forEach(({y,z},i)=>{
  const t=group(m.g,0,y,z);t.rotation.x=inclinacion;t.add(canastilla(i?'bosque':'carbon'));carga(t)(listas[i])
 })
 return m.g
}
