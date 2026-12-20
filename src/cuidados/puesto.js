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

export const centro=13.79
export function montar(scene){
 const raiz=group(scene,centro,0,.19),fijo=group(raiz),madera=wood(0xc59964)
 raiz.name='Cuidados · Nutrición y rescate'
 box(fijo,green,0,1.29,-.125,1.9,1.56,.046,.022)
 for(const x of [-.925,.925])box(fijo,madera,x,1.04,.005,.054,2.08,.32,.009)
 for(const x of [-.82,.82])box(fijo,pine,x,.38,.138,.06,.76,.055)
 for(const y of [.705,1.134,1.552,2.062])box(fijo,madera,0,y,0,1.92,.045,.36,.009)
 for(const y of [.69,1.12,1.54])box(fijo,pine,0,y,.18,1.9,.086,.015,.005)
 box(fijo,0x17382d,0,1.983,.002,1.80,.127,.254,.01)
 sign(fijo,0,1.982,.132,1.52,.091,0,writing('C U I D A D O S    /    vivero'))
 // Los rótulos se leen a la altura del borde, sin tapar los utensilios.
 const zonas=[],objetos={}
 for(const [i,[k,nombre,c]] of herramientas.entries()){
  const superior=i<5,x=(i%5-2)*.353,y=superior?1.716:1.315
  const g=group(raiz,x,(superior?1.575:1.157)+(k==='sonda'?.131:k==='aro'?.076:rociador(k)?.117:.08),.05)
  objetos[k]=g
  pieza(g,k,c);batch(g)
  box(fijo,c,x-.145,y-.18,.195,.017,.051,.008)
  sign(fijo,x,y-.18,.196,.262,.063,0,writing(nombre,'#fff4d9','bold Arial'))
  zonas.push({k,x,y:y-.023,w:.169,h:.201})
 }
 for(const [x,k,label] of [[-.62,'rescate','Rescate'],[0,'pileta','Enjuague'],[.62,'riego','Goteo']]){
  zonas.push({k,x,y:.878,w:.28,h:.215})
  sign(fijo,x,.691,.195,.40,.062,0,writing(label,'#fff4d9','bold Arial'))
 }
 // Lavado de la herramienta entre ejemplares.
 box(fijo,azul,0,.781,.011,.447,.116,.28,.017)
 box(fijo,agua,0,.841,.011,.395,.01,.241,.003)
 tube(fijo,gris,[[.15,.834,-.07],[.15,.994,-.07],[.087,1.027,-.027],[.012,1,0],[.012,.964,0]],.014)
 tube(fijo,azul,[[.61,.81,-.053],[.795,.773,-.008],[.794,.46,.12],[.51,.315,.093],[.47,.848,.021],[.618,.953,0]],.019)
 cyl(fijo,gris,.624,.915,.036,.035,.129).rotation.x=Math.PI/2
 box(fijo,ivory,.615,.781,.132,.246,.081,.038,.014)
 sign(fijo,.615,.78,.153,.21,.054,0,writing('$89.990','#193542','bold Arial'))
 batch(fijo)
 const llave=group(raiz,.624,.918,.12)
 ring(llave,0xdd6443,0,0,0,.086,.012).rotation.x=0
 for(let i=0;i<3;i++)box(llave,0xdd6443,0,0,0,.17,.015,.015).rotation.z=i*Math.PI/3
 ball(llave,ivory,.083,0,.01,.019)
 batch(llave)
 const planta=tagete(group(raiz,-.62,.732,.024))
 const manchas=group(raiz,-.62,.937,.024),barrera=group(raiz,-.62,.915,.03)
 for(let i=0;i<10;i++)ball(manchas,0xeee4d7,.079*Math.cos(i*2.4),.013*(i%4),.079*Math.sin(i*2.4),.014,.009,.011)
 batch(manchas);pieza(barrera,'aro',ocre);batch(barrera)
 barrera.scale.set(1.46,2.18,1.46)
 return {raiz,objetos,zonas,llave,planta,manchas,barrera}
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
