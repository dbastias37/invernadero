import {T,group,cyl,box,ball,ring,tube,beam,batch,green,ivory,copper,clay,pine,iron,sign,writing,wood} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power} from '../grip.js'

const ocre=0xe9ae47,agua=0x6ecad7,azul=0x256375,gris=0xa2ada5
export const herramientas=[
 ['N','N · Hojas',0x42865b],['P','P · Raíz',0xcf6538],['K','K · Fruto',0x965481],['micro','Micros',0x427e99],
 ['horquilla','Horquilla',0xb87035],['sonda','Sonda',0x159895],
 ['aro','Aislar',ocre],['pulgon','Pulgón',0x507b43],['acaros','Ácaros',0x964136],['oidio','Oídio',0x6358a0]
]
export const frasco=k=>['N','P','K','micro'].includes(k)
export const rociador=k=>['acaros','pulgon','oidio'].includes(k)
function pieza(g,k,c){
 if(frasco(k)){
  cyl(g,c,0,-.017,0,.047,.126,.047)
  cyl(g,ivory,0,-.009,0,.0475,.072)
  cyl(g,c,0,.065,0,.025,.04,.047)
  cyl(g,iron,0,.088,0,.026,.012)
  cyl(g,c,0,.105,0,.022,.023)
  ring(g,ivory,0,-.074,0,.045,.003)
  sign(g,0,-.006,.048,.064,.041,0,writing(k==='micro'?'µ':k,'#173238','bold Arial'))
 }else if(k==='horquilla'){
  cyl(g,c,0,-.015,0,.02,.14,.021)
  ring(g,copper,0,.044,0,.02,.004)
  cyl(g,gris,0,.08,0,.007,.06)
  box(g,iron,0,.11,0,.09,.018,.018,.004)
  for(const x of [-.037,0,.037])tube(g,gris,[[x,.11,0],[x,.148,0],[x,.183,-.018]],.006,6)
 }else if(k==='sonda'){
  box(g,c,0,.067,0,.101,.128,.044,.016)
  box(g,iron,0,.086,.023,.08,.055,.009,.004)
  box(g,0xc0eca6,0,.086,.028,.069,.044,.004)
  for(let i=-2;i<=2;i++)box(g,green,.011*i,.08+i*.002,.031,.006,.018+i*.004,.002)
  for(const x of [-.023,.023]){
   cyl(g,gris,x,-.042,0,.005,.16)
   cyl(g,copper,x,-.125,0,.005,.012,.001)
  }
  cyl(g,ivory,0,.04,.024,.012,.006).rotation.x=Math.PI/2
 }else if(k==='aro'){
  for(const y of [-.068,.068])ring(g,c,0,y,0,.105,.008)
  for(let i=0;i<6;i++)cyl(g,i%2?ivory:ocre,.105*Math.sin(i*Math.PI/3),0,.105*Math.cos(i*Math.PI/3),.004,.139)
  box(g,ocre,0,0,.108,.075,.052,.006,.002)
  sign(g,0,0,.113,.067,.042,0,writing('II','#513319','bold Arial'))
 }else if(rociador(k)){
  cyl(g,c,0,-.061,0,.044,.112,.052)
  cyl(g,ivory,0,-.057,0,.05,.055,.052)
  cyl(g,c,0,.013,0,.021,.036,.044)
  cyl(g,c,0,.049,0,.021,.04)
  box(g,ivory,0,.085,-.019,.048,.043,.12,.009)
  box(g,c,0,.089,-.086,.033,.029,.035,.003)
  box(g,iron,0,.052,-.054,.016,.063,.014,.005).rotation.x=.43
  sign(g,0,-.054,.053,.072,.034,0,writing(k==='oidio'?'F-3':k==='pulgon'?'I-1':'A-2','#311d34','bold Arial'))
 }
}

function tagete(g){
 cyl(g,clay,0,.058,0,.096,.116,.076)
 ring(g,clay,0,.113,0,.094,.008)
 cyl(g,0x56402a,0,.114,0,.092,.004)
 for(let i=0;i<7;i++){
  const b=group(g,0,.115,0)
  b.rotation.y=i*2.4
  const h=.114+.024*(i%3)
  beam(b,0x60a04e,[0,0,0],[.088,h,0],.006)
  for(let j=1;j<=3;j++)for(const lado of [-1,1]){
   const hoja=ball(b,j===3?0xa9b745:0x719039,.025*j,h*.245*j,.023*lado,.019,.007,.046)
   hoja.rotation.x=-lado*.5
  }
  if(i%3===0){
   for(let t=0;t<8;t++)ball(b,t%2?ocre:0xed9128,.088+.019*Math.sin(t*.785),h,.019*Math.cos(t*.785),.014,.012,.014)
   ball(b,0xf0ac28,.088,h+.01,0,.023,.013,.023)
  }
 }
 return batch(g)
}

export function enMano(k){
 const g=new T.Group(),obj=group(g)
 const c=herramientas.find(h=>h[0]===k)?.[2]
 if(k==='rescate'){
  obj.scale.setScalar(.77)
  obj.position.y=-.065
  tagete(obj)
 }else{
  if(k==='aro')obj.position.z=-.105
  if(k==='sonda')obj.position.y=.024
  pieza(obj,k,c)
  batch(obj)
 }
 const mano=mano20({largo:.335})
 mano.update(power(k==='rescate'?5.6:frasco(k)?4.5:k==='aro'?1:2))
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
 const raiz=group(scene),fijo=group(raiz),madera=wood(0xd3a770)
 raiz.name='Carro de cuidados'
 for(const x of [-.527,.527])for(const z of [-.317,.317]){
  const rueda=group(fijo,x,.067,z)
  cyl(rueda,iron,0,0,0,.065,.046).rotation.z=Math.PI/2
  cyl(rueda,gris,0,0,0,.036,.053).rotation.z=Math.PI/2
  box(fijo,pine,x,.429,z,.044,.667,.044,.009)
  cyl(fijo,copper,x,.15,z,.031,.056)
 }
 box(fijo,green,0,.233,0,1.161,.046,.744,.012)
 box(fijo,madera,0,.244,0,1.11,.029,.686)
 for(const s of [-1,1]){
  box(fijo,0x478979,s*.254,.39,.062,.447,.244,.45,.014)
  box(fijo,green,s*.254,.504,.062,.461,.028,.46,.011)
  box(fijo,copper,s*.254,.434,.291,.126,.035,.022,.006)
 }
 box(fijo,madera,0,.688,0,1.2,.058,.796,.014)
 box(fijo,green,0,.641,.354,1.163,.075,.046,.009)

 for(const x of [-.53,.53]){
  box(fijo,green,x,.988,-.283,.042,.566,.069,.008)
  box(fijo,pine,x,.83,-.041,.042,.259,.051,.007)
 }
 for(const [y,z] of [[.903,-.04],[1.207,-.27]]){
  box(fijo,madera,0,y,z,1.15,.038,.226,.009)
  box(fijo,pine,0,y-.017,z+.113,1.149,.082,.02,.005)
 }
 const zonas=[],objetos={}
 for(const [i,[k,nombre,c]] of herramientas.entries()){
  const superior=i<5,x=(i%5-2)*.219,y=superior?1.226:.922,z=superior?-.27:-.04
  const g=group(raiz,x,y+(k==='sonda'?.131:k==='aro'?.076:rociador(k)?.117:.08),z)
  objetos[k]=g
  pieza(g,k,c);batch(g)
  box(fijo,c,x-.097,y-.035,z+.126,.012,.056,.007)
  sign(fijo,x+.003,y-.035,z+.124,.17,.05,0,writing(nombre,'#fff4d9','bold Arial'))
  zonas.push({k,x,y:y+.075,z:z+.054,w:.107,h:.128})
 }
 for(const [x,k,label] of [[-.343,'rescate','Rescate'],[0,'aislado','Observación'],[.336,'pileta','Enjuague']]){
  zonas.push({k,x,y:.82,z:.272,w:.164,h:.133})
  box(fijo,green,x,.707,.399,.307,.068,.019,.006)
  sign(fijo,x,.707,.41,.259,.053,0,writing(label,'#fff4d9','bold Arial'))
 }
 // Bandeja de observación separada y pileta para lavar sólo el rociador.
 for(const x of [-.343,0]){
  box(fijo,0x7c966f,x,.727,.235,.301,.02,.293,.014)
  for(const s of [-1,1]){
   box(fijo,ivory,x+s*.149,.739,.235,.012,.032,.299,.003)
   box(fijo,ivory,x,.739,.235+s*.148,.299,.032,.012,.003)
  }
 }
 box(fijo,azul,.343,.77,.237,.296,.101,.271,.017)
 box(fijo,agua,.343,.823,.237,.262,.008,.23,.003)
 tube(fijo,gris,[[.455,.804,.14],[.455,.964,.14],[.416,.982,.185],[.37,.963,.222],[.37,.931,.222]],.009)
 batch(fijo)
 const planta=tagete(group(raiz,-.343,.74,.239))
 const manchas=group(raiz,-.343,.945,.239),barrera=group(raiz,-.343,.923,.24)
 for(let i=0;i<10;i++)ball(manchas,0xeee4d7,.079*Math.cos(i*2.4),.013*(i%4),.079*Math.sin(i*2.4),.014,.009,.011)
 batch(manchas);pieza(barrera,'aro',ocre);batch(barrera)
 barrera.scale.set(1.32,2.18,1.32)
 return {raiz,objetos,zonas,planta,manchas,barrera}
}

export function maquina(scene){
 const raiz=group(scene),g=group(raiz)
 raiz.name='Unidad de goteo'
 for(const x of [-.221,.221])for(const z of [-.189,.189])
  cyl(g,iron,x,.053,z,.042,.106)
 box(g,azul,0,.156,0,.56,.134,.483,.026)
 cyl(g,0x4c9d9c,0,.562,-.034,.229,.708)
 for(const y of [.245,.319,.794,.889])ring(g,ivory,0,y,-.034,.23,.013)
 cyl(g,azul,0,.934,-.034,.245,.07)
 cyl(g,iron,0,.985,-.034,.082,.043)
 tube(g,gris,[[0,1,-.034],[.19,1.082,-.04],[.263,.934,-.052],[.253,.411,-.049],[.29,.1,.046],[.25,.019,.247]],.019)
 tube(g,azul,[[-.097,.166,.186],[-.259,.27,.16],[-.273,.779,.133],[-.11,.843,.16]],.021)
 cyl(g,copper,-.142,.441,.184,.041,.242)
 for(const y of [.337,.545])ring(g,iron,-.142,y,.184,.039,.007)
 box(g,pine,.05,.764,.178,.353,.208,.124,.023)
 box(g,ivory,.05,.764,.247,.309,.165,.022,.015)
 sign(g,.05,.807,.261,.265,.055,0,writing('GOTEO','#224c4b','bold Arial'))
 cyl(g,copper,.035,.485,.224,.046,.084).rotation.x=Math.PI/2
 const llave=group(raiz,.035,.485,.276)
 ring(llave,0xe66140,0,0,0,.116,.016).rotation.x=0
 for(let i=0;i<3;i++)box(llave,0xe66140,0,0,0,.233,.019,.021).rotation.z=i*Math.PI/3
 ball(llave,ivory,.094,0,.015,.021)
 const estado=group(raiz,.05,.732,.261)
 const luz=ball(estado,0x2fb455,-.103,0,0,.016)
 const rotulo=sign(estado,.018,0,.001,.194,.043,0,()=>{})
 batch(g);batch(llave)
 let anterior
 return {raiz,llave,marcar(abierto){
  if(anterior===abierto)return
  anterior=abierto
  const tex=rotulo.material.map,b=tex.image
  b.getContext('2d').clearRect(0,0,b.width,b.height)
  writing(abierto?'En marcha':'Cerrado','#1e4144','bold Arial')(b.getContext('2d'),b.width,b.height)
  tex.needsUpdate=true
  luz.visible=abierto
 }}
}
// Se monta en el mismo nodo que la tierra. Si el recipiente gira o se mueve
// la barrera y el gotero lo acompañan. Ningún accesorio intercepta la mira.
export function accesorio(tipo){
 const g=new T.Group()
 if(tipo==='aro'){
  pieza(g,'aro',ocre)
 }else if(tipo==='goteo'){
  tube(g,azul,[[-.105,-.033,0],[-.105,.024,0],[-.08,.049,0],[-.056,.04,0]],.006,9)
  ball(g,agua,-.056,.026,0,.005,.009,.005)
 }else if(tipo==='maleza'){
  for(let i=0;i<6;i++){
   const a=group(g,.04,.02,.038);a.rotation.y=i*Math.PI/3
   ball(a,0xabca62,0,.02,.014,.009,.034,.008).rotation.x=.5
  }
 }else{
  for(let i=0;i<9;i++){
   const a=i*2.4,blanco=tipo==='oidio'
   ball(g,blanco?ivory:tipo==='acaros'?0xf38c40:0x364e19,.075*Math.cos(a),.04+.012*(i%4),.075*Math.sin(a),blanco?.012:.006,.005,.007)
  }
 }
 batch(g)
 g.traverse(o=>{o.raycast=()=>{}})
 return g
}
