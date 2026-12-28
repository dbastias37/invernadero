import {placa,esmalte,cabecera,ramita} from './rotulos.js'
import {coloniaEnPlanta} from '../inspeccion/colonia.js'
import {hierba} from './hierba.js'
import {firmaPoda} from '../poda/estado.js'
import {tejido} from '../vivero/escena.js'
import {porClave} from '../vivero/catalogo.js'
import {problemas} from '../cultivo/sanidad.js'
import {limpiar,limitesVisibles} from '../estudio/malla.js'
import {chorro as caida} from '../agua/chorros.js'
import {nutriente,pulverizador,sonda,horquilla} from './envases.js'
import {T,group,cyl,box,ball,ring,tube,batch,green,ivory,copper,clay,pine,iron,sign,wood,standard} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power} from '../grip.js'

const ocre=0xe9ae47,azul=0x256375,gris=0xa2ada5
export const herramientas=[
 ['N','N · Nitrógeno',0x42865b],['P','P · Fósforo',0xcf6538],['K','K · Potasio',0x965481],['micro','Micronutrientes',0x427e99],
 ['horquilla','Horquilla',0xb87035],['sonda','Sonda',0x159895],
 ['aro','Aislamiento',ocre],['pulgon','Pulgón',0x507b43],['acaros','Ácaros',0x964136],['oidio','Oídio',0x6358a0]
]
export const frasco=k=>['N','P','K','micro'].includes(k)
export const rociador=k=>['acaros','pulgon','oidio'].includes(k)
const conGatillo=k=>k==='agua'||rociador(k)
function pieza(g,k,c){
 if(frasco(k))return nutriente(g,k,c)
 if(conGatillo(k))return pulverizador(g,k,c)
 if(k==='horquilla')return horquilla(g)
 if(k==='sonda')return sonda(g,c)
 if(k==='aro'){
  const bronce=standard(0xc98c42,{metalness:.58,roughness:.29})
  const velo=standard(0xbcdfd1,{transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false,roughness:.36})
  const pantalla=new T.Mesh(new T.CylinderGeometry(.103,.103,.128,48,1,true),velo)
  g.add(pantalla)
  for(const lado of [-1,1]){
   const y=lado*.065
   ring(g,green,0,y,0,.103,.007,48)
   ring(g,bronce,0,y,0,.11,.0018,48)
   ring(g,ivory,0,y-lado*.009,0,.103,.002,48)
  }
  for(let i=0;i<4;i++){
   const soporte=group(g)
   soporte.rotation.y=i*Math.PI/2
   box(soporte,green,0,0,.104,.012,.13,.006,.002)
   for(const y of [-.054,.054]){
    box(soporte,c,0,y,.106,.023,.021,.008,.003)
    cyl(soporte,bronce,0,y,.112,.004,.005,.004,12).rotation.x=Math.PI/2
   }
  }
  box(g,bronce,0,0,.109,.099,.04,.009,.004)
  box(g,green,0,0,.114,.094,.034,.004,.002)
  sign(g,0,0,.117,.088,.025,0,esmalte('Aislamiento'))
  for(const x of [-.045,.045])for(const y of [-.014,.014])ball(g,ivory,x,y,.117,.0016)
  for(const x of [-.108,.108]){
   cyl(g,bronce,x,0,0,.007,.075)
   for(const y of [-.029,.029])ring(g,green,x,y,0,.007,.0018)
  }
 }
}

function macetaRescate(g){
 const maceta=group(g)
 cyl(maceta,clay,0,.058,0,.096,.116,.076,40)
 for(const [y,r,t,color] of [[.009,.078,.004,0x9c4a33],[.088,.092,.002,ivory],[.095,.093,.002,ivory],[.113,.094,.008,clay]])
  ring(maceta,color,0,y,0,r,t,40)
 cyl(maceta,0x56402a,0,.117,0,.091,.004,.091,40)
 batch(maceta)
 let anterior,planta
 return (tipo,clave='O001',semillaVisual=3297,p)=>{
  const nivel=p?.cuidados?.extension??p?.cuidados?.severidad??65
  const estado=clave+'-'+semillaVisual+'-'+(tipo||'')+'-'+firmaPoda(p)+'-'+Math.floor(nivel/5)
  if(estado===anterior)return
  anterior=estado
  if(planta){planta.removeFromParent();limpiar(planta)}
  planta=tejido(porClave.get(clave),{ejemplar:p,pose:p?.edad??4,variante:p?.variante||0,semillaVisual,estres:0,lod:1,organos:[],
   sintomas:tipo&&tipo!=='maleza'&&!problemas[tipo].transmite?[{tipo,severidad01:.65,organo:problemas[tipo].organo}]:[]},true)
  const tam=limitesVisibles(planta).getSize(new T.Vector3())
  // La roseta joven debe leerse desde la entrada, sin rebasar el aro.
  const escala=p?.caso?1.85:1.55
  planta.scale.setScalar(Math.min(escala,.25/Math.max(tam.x,tam.z),.36/tam.y))
  if(tipo&&problemas[tipo].transmite)coloniaEnPlanta(planta,p||{semillaVisual},tipo,nivel)
  if(tipo==='maleza')hierba(planta,p||{semillaVisual},.089/planta.scale.x)
  planta.position.y=.119
  g.userData.alto=.119+tam.y*planta.scale.y
  g.add(planta)
 }
}

export const sintomaVecinal=p=>!p.tratada&&!p.corregida&&!p.alta?p.caso:p.cuidados.foco
export function macetaVecinal(p){
 const g=new T.Group()
 g.name='Rescate · '+p.id
 macetaRescate(g)(sintomaVecinal(p),p.clave,p.semillaVisual,p)
 return g
}

export function enMano(k){
 const g=new T.Group(),obj=group(g)
 const c=k==='agua'?0x459abb:herramientas.find(h=>h[0]===k)?.[2]
 let movil
 if(k==='rescate'){
  obj.scale.setScalar(1)
  obj.position.y=-.065
  const ver=macetaRescate(obj)
  g.actualizarRescate=p=>ver(p?.caso?sintomaVecinal(p):null,p?.clave,p?.semillaVisual,p)
  g.actualizarRescate()
 }else{
  if(k==='aro')obj.position.z=-.105
  if(k==='sonda')obj.position.y=.024
  if(conGatillo(k))obj.position.y=-.032
  if(frasco(k))obj.position.y=.031
  pieza(obj,k,c)
  if(frasco(k)||conGatillo(k)){
   movil=obj.getObjectByName(frasco(k)?'Tapa abatible':'Palanca de tratamiento')
   obj.attach(movil)
   movil.removeFromParent()
   batch(movil)
  }
  batch(obj)
  if(movil)obj.add(movil)
 }
 const mano=mano20({largo:.335})
 const agarre=k==='rescate'?5.6:frasco(k)?4.8:k==='aro'?1:2
 mano.update(power(agarre,conGatillo(k)?0:null))
 if(frasco(k)){
  g.aplicar=(fase,u)=>{
   movil.rotation.x=-2.44*Math.min(1,fase*1.7)
  }
 }else if(conGatillo(k)){
  let anterior=-1
  g.aplicar=fase=>{
   if(fase===anterior)return
   anterior=fase
   movil.rotation.x=-.38*fase
   mano.update(power(agarre,fase))
  }
 }
 if(obj.contenido){
  g.contenido=obj.contenido
  g.colorProducto=c
  g.salida=frasco(k)?new T.Vector3(0,.115,0):new T.Vector3(0,.078,-.103)
  g.envase=obj
 }
 g.objeto=obj;g.guante=mano
 g.add(mano.root)
 g.position.set(.18,-.15,-.45)
 g.rotation.set(-.18,-.37,-.12,'YXZ')
 return g
}

export const centro=19
export function repuesto(k){
 const g=new T.Group()
 pieza(g,k,herramientas.find(h=>h[0]===k)?.[2]||green)
 return batch(g)
}
export function montar(scene){
 const raiz=group(scene),fijo=group(raiz),madera=wood(0xc79d71)
 const metal=standard(0xd1aa73,{metalness:.29,roughness:.36}),oscuro=0x163c36
 const nogal=wood(0x815039),verde=0x3b6456
 const remache=(x,y,z,r=.006)=>cyl(fijo,metal,x,y,z,r,.006,r,12).rotation.x=Math.PI/2
 raiz.name='Carro de cuidados'
 const ruedas=[]
 for(const x of [-.527,.527])for(const z of [-.317,.317]){
  const pivote=group(raiz,x,.065,z),llanta=group(pivote),horquilla=group(pivote)
  ruedas.push({pivote,llanta})
  cyl(llanta,iron,0,0,0,.061,.038,.061,32).rotation.z=Math.PI/2
  for(const s of [-1,1]){
   ring(llanta,iron,s*.011,0,0,.055,.01).rotation.set(0,Math.PI/2,0)
   cyl(llanta,gris,s*.02,0,0,.043,.006).rotation.z=Math.PI/2
   for(let i=0;i<6;i++)cyl(llanta,oscuro,s*.023,Math.cos(i*1.0472)*.03,Math.sin(i*1.0472)*.03,.006,.003,.006,10).rotation.z=Math.PI/2
   box(horquilla,verde,s*.029,.041,0,.008,.101,.045,.003)
   cyl(horquilla,metal,s*.035,0,0,.013,.007,.013,6).rotation.z=Math.PI/2
  }
  cyl(horquilla,metal,0,.081,0,.037,.018)
  box(horquilla,oscuro,0,.066,.054,.052,.01,.048,.003).rotation.x=.38
  batch(horquilla);batch(llanta)
  box(fijo,pine,x,.429,z,.044,.667,.044,.009)
  for(const y of [.195,.288,.586])box(fijo,metal,x,y,z,.052,.018,.052,.003)
  cyl(fijo,copper,x,.15,z,.031,.056)
 }
 for(const lado of [-1,1]){
  const x=lado*.58
  tube(fijo,metal,[[x,.712,-.223],[x,.94,-.223],[x,.99,-.195],[x,1,-.13],[x,1,.19],[x,.99,.244],[x,.94,.275],[x,.712,.275]],.013,40)
  cyl(fijo,nogal,x,1,.03,.024,.32).rotation.x=Math.PI/2
  for(const z of [-.13,.19])cyl(fijo,metal,x,1,z,.026,.016).rotation.x=Math.PI/2
  for(const z of [-.223,.275]){
   cyl(fijo,oscuro,x,.728,z,.022,.028)
   ring(fijo,metal,x,.743,z,.021,.003)
  }
 }
 box(fijo,green,0,.233,0,1.161,.046,.744,.012)
 box(fijo,madera,0,.244,0,1.11,.029,.686)
 for(const s of [-1,1]){
  box(fijo,0x396959,s*.254,.39,.062,.447,.244,.45,.014)
  box(fijo,green,s*.254,.504,.062,.461,.028,.46,.011)
  const x=s*.254
  box(fijo,verde,x,.383,.292,.414,.189,.015,.012)
  for(let i=0;i<7;i++)box(fijo,0x466e5b,x+(i-3)*.056,.379,.301,.051,.14,.008,.004)
  for(const a of [-1,1])remache(x+a*.072,.422,.308,.014)
  tube(fijo,metal,[[x-.072,.422,.301],[x-.065,.422,.334],[x,.416,.34],[x+.065,.422,.334],[x+.072,.422,.301]],.008,14)
  box(fijo,metal,x,.349,.31,.213,.056,.009,.004)
  box(fijo,ivory,x,.349,.315,.2,.043,.004)
  sign(fijo,x,.349,.318,.18,.033,0,placa(s<0?'Nutrición':'Sanidad','#bd8e4c'))
 }
 box(fijo,madera,0,.688,0,1.2,.058,.796,.014)
 box(fijo,green,0,.641,.354,1.163,.075,.046,.009)
 box(fijo,nogal,0,.667,.393,1.192,.032,.015,.004)
 box(fijo,metal,0,.626,.379,1.14,.005,.005)
 // Respaldo de listones con una cornisa de madera y placa esmaltada.
 for(let i=0;i<13;i++){
  const x=(i-6)*.081
  box(fijo,i%2?0x487263:0x446e60,x,1.186,-.386,.079,.93,.018,.003)
 }
 for(const x of [-.536,.536]){
  box(fijo,nogal,x,1.183,-.371,.046,.935,.054,.006)
  for(const y of [1.576,1.337,1.116,.839])remache(x,y,-.343,.008)
  tube(fijo,metal,[[x,1.195,-.281],[x,1.084,-.254],[x,1.02,-.151],[x,.932,-.062]],.008,10)
 }
 box(fijo,nogal,0,1.662,-.357,1.148,.035,.094,.008)
 box(fijo,oscuro,0,1.576,-.36,1.026,.133,.046,.016)
 for(const y of [1.522,1.63])box(fijo,metal,0,y,-.336,1,.004,.004)
 const titulo=sign(fijo,0,1.576,-.334,.726,.099,0,cabecera(''))
 for(const s of [-1,1]){
  const x=s*.428
  sign(fijo,x,1.576,-.333,.08,.08,0,ramita).scale.x=-s
  remache(s*.483,1.576,-.334)
 }

 for(const x of [-.53,.53]){
  box(fijo,green,x,.958,-.283,.042,.506,.069,.008)
  box(fijo,pine,x,.807,-.041,.042,.202,.051,.007)
 }
 for(const [y,z] of [[.903,-.04],[1.207,-.27]]){
  box(fijo,madera,0,y,z,1.15,.038,.226,.009)
  box(fijo,green,0,y-.017,z+.113,1.149,.082,.02,.005)
  for(const a of [-1,1]){
   box(fijo,metal,0,y-.017+a*.034,z+.124,1.139,.004,.004)
   remache(a*.558,y-.017,z+.124)
  }
 }
 const zonas=[],objetos={}
 for(const [i,[k,nombre,c]] of herramientas.entries()){
  const superior=i<5,x=(i%5-2)*.219,y=superior?1.226:.922,z=superior?-.27:-.04
  const g=group(raiz,x,y+(k==='sonda'?.131:k==='aro'?.076:rociador(k)?.117:.08),z)
  g.name=nombre;objetos[k]=g
  if(rociador(k))g.rotation.y=-.52
  pieza(g,k,c);batch(g)
  if(k==='aro'){
   ring(fijo,metal,x,y+.003,z,.098,.002,48)
   for(const lado of [-1,1])box(fijo,oscuro,x+lado*.097,y+.008,z,.014,.016,.041,.002)
  }else if(frasco(k)||rociador(k)){
   cyl(fijo,oscuro,x,y-.001,z,.064,.004)
   ring(fijo,metal,x,y+.002,z,.061,.0026,24)
  }else if(k==='horquilla'||k==='sonda'){
   // Soportes de la herramienta vertical y los electrodos.
   for(const dx of (k==='sonda'?[-.023,.023]:[0])){
    const r=k==='sonda'?.013:.026
    cyl(fijo,green,x+dx,y+.009,z,r,.018,r+.004)
    ring(fijo,metal,x+dx,y+.018,z,r,.002,16)
   }
  }
  const tinta='#'+new T.Color(c).getHexString()
  box(fijo,oscuro,x,y-.017,z+.125,.208,.061,.006,.004)
  sign(fijo,x,y-.017,z+.129,.2,.05,0,placa(nombre.replace(/^[NPK] · /,''),tinta))
  zonas.push({k,x,y:y+.075,z:z+.054,w:.107,h:.128})
 }
 for(const [x,k,label] of [[-.343,'rescate','Rescate'],[0,'aislado','Observación'],[.336,'pileta','Enjuague']]){
  zonas.push({k,x,y:.82,z:.272,w:.164,h:.133})
  box(fijo,green,x,.707,.399,.314,.068,.019,.006)
  for(const s of [-1,1])remache(x+s*.145,.707,.41,.004)
  sign(fijo,x,.707,.41,.266,.059,0,esmalte(label))
 }
 // Bandeja de observación separada y pileta para lavar sólo el rociador.
 for(const x of [-.343,0]){
  box(fijo,x?0x566344:0x44695e,x,.727,.235,.301,.02,.293,.009)
  for(let j=-5;j<=5;j++)box(fijo,x?0x798659:0x678e7e,x+j*.023,.737,.235,.012,.005,.237,.002)
  if(!x){
   cyl(fijo,oscuro,x,.741,.235,.11,.003,.11,48)
   ring(fijo,metal,x,.743,.235,.105,.0015,48)
   ring(fijo,verde,x,.743,.235,.076,.002,48)
   // Lupa grabada en el apoyo central.
   ring(fijo,ivory,-.009,.743,.226,.025,.003,32)
   box(fijo,ivory,.02,.744,.255,.008,.004,.036,.002).rotation.y=.785
  }
  for(let j=-2;j<=2;j++)cyl(fijo,oscuro,x+j*.031,.738,.365,.006,.004,.006,10)
  for(const s of [-1,1]){
   box(fijo,ivory,x+s*.149,.739,.235,.012,.032,.299,.003)
   box(fijo,ivory,x,.739,.235+s*.148,.299,.032,.012,.003)
  }
 }
 // Lavamanos con profundidad, borde esmaltado y rebalse.
 const aguaClara=standard(0x65c3cd,{roughness:.19,transparent:true,opacity:.66,depthWrite:false})
 box(fijo,azul,.343,.739,.237,.296,.042,.271,.013)
 box(fijo,0x70aaa9,.343,.76,.237,.276,.01,.251)
 for(const s of [-1,1]){
  for(const [color,alto,h] of [[azul,.787,.067],[ivory,.823,.012]]){
   box(fijo,color,.343+s*.139,alto,.237,.019,h,.269,.005)
   box(fijo,color,.343,alto,.237+s*.126,.268,h,.019,.005)
  }
 }
 cyl(fijo,iron,.34,.767,.236,.03,.003)
 ring(fijo,gris,.34,.769,.236,.03,.004)
 for(let i=-2;i<=2;i++)box(fijo,gris,.34,.77,.236+i*.009,.05,.002,.003)
 box(fijo,aguaClara,.343,.801,.237,.26,.002,.234)
 const ondas=[0,1,2].map(()=>ring(raiz,0xb5ebe7,.356,.803,.232,.05,.0013,32))
 cyl(fijo,metal,.45,.837,.111,.019,.047)
 tube(fijo,metal,[[.45,.829,.111],[.45,.953,.111],[.43,.973,.132],[.36,.959,.212],[.356,.92,.232]],.011)
 cyl(fijo,metal,.356,.914,.232,.016,.029)
 ring(fijo,iron,.356,.904,.232,.016,.002)
 cyl(fijo,metal,.45,.878,.111,.016,.025)
 box(fijo,azul,.431,.878,.111,.075,.013,.016,.004)
 batch(fijo)
 const caudal=caida(raiz)
 const boca=new T.Vector3(.356,.90,.232),superficie=new T.Vector3(.356,.802,.232)
 let tiempoLavado=0
 function lavar(activo,dt){
  for(let i=0;i<ondas.length;i++){
   const o=ondas[i]
   o.visible=!!activo
   if(!activo)continue
   const u=(tiempoLavado*1.9+i/3)%1
   o.scale.setScalar(.22+u*1.92)
   o.position.y=.803+.001*Math.sin(u*6)
  }
  if(!activo){caudal.parar();tiempoLavado=0;return}
  tiempoLavado+=dt
  caudal.mostrar('llave',boca,superficie,tiempoLavado,{ancho:.014,radio:.005})
 }
 // Durante una jornada vecinal se ilumina la placa del próximo útil.
 const indicador=group(raiz)
 const oro=standard(0xffdc76,{emissive:0xd38015,emissiveIntensity:.58})
 box(indicador,oro,0,0,0,.157,.006,.004,.002)
 batch(indicador);indicador.visible=false
 let anterior=''
 function orientar(texto,util){
  if(texto!==anterior){
   anterior=texto
   const mapa=titulo.material.map,{width:w,height:h}=mapa.image,b=mapa.image.getContext('2d')
   b.clearRect(0,0,w,h)
   cabecera(texto)(b,w,h)
   mapa.needsUpdate=true
  }
  indicador.visible=!!util
  if(!util)return
  const zona=zonas.find(a=>a.k===util)
  const bandeja=util==='rescate'||util==='pileta'||util==='aislado'
  indicador.scale.x=bandeja?1.53:1
  indicador.position.set(zona.x,bandeja?.681:zona.y-.121,bandeja?.413:zona.z+.079)
 }
 const planta=group(raiz,-.343,.74,.239),sintomas=macetaRescate(planta)
 sintomas('oidio')
 const barrera=group(raiz,-.343,.923,.24)
 pieza(barrera,'aro',ocre);batch(barrera)
 barrera.scale.setScalar(1.26)
 return {raiz,objetos,zonas,planta,sintomas,barrera,lavar,ruedas,orientar,altura:()=>planta.position.y+planta.userData.alto}
}

// La barrera sigue el recipiente y deja libre la mira.
export function accesorio(tipo){
 const g=new T.Group()
 if(tipo==='aro'){
  pieza(g,'aro',ocre)
 }
 batch(g)
 g.traverse(o=>{o.raycast=()=>{}})
 return g
}
