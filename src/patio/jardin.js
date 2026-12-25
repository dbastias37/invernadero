import {T,group,box,cyl,wood,batch} from '../art.js'
import {Malla,v,offset,polar,tau,sin,cos} from '../estudio/malla.js'
import {brisa} from './brisa.js'
import {intemperie} from './tiempo.js'

const corteza=0x76533f
const verdes=[0x315849,0x426b40,0x568241,0x82a747,0xa7bf58]
const flores=[[0xee6c5d,0xffb67b],[0xffeed4,0xfff6e2],[0xf2a32e,0xffdf76],[0xb86cab,0xf6a6ba],[0xe4496a,0xff91a4]]

// Una malla por macizo y otra por sus corolas. La segunda guarda también
// las coordenadas del capullo. Los pétalos se pliegan sobre el cáliz.
function jardin(padre,viento,azar){
 const verde=new Malla(),flor=new Malla(),cerrada=[]
 function hoja(p,angulo,alto,largo,ancho,c){
  const u=polar(angulo),w=polar(angulo+Math.PI/2)
  u.y=alto
  const centro=offset(p,u,largo*.48),punta=offset(p,u,largo)
  centro.y+=largo*.1
  const a=verde.punto(p,c,.59),b=verde.punto(centro,c,1.17),d=verde.punto(punta,c,1.23)
  for(const s of [-1,1]){
   const q=offset(centro,w,s*ancho);q.y-=ancho*.46
   const e=verde.punto(q,c,s<0?.78:.96)
   if(s<0)verde.ind.push(a,b,e,b,d,e)
   else verde.ind.push(a,e,b,b,e,d)
  }
 }
 function corola(p,r,colores,azimut){
  const normal=polar(azimut);normal.y=.74+azar()*.85;normal.normalize()
  const eje=polar(azimut+Math.PI/2),otro=normal.clone().cross(eje)
  const n=colores===flores[2]?11:colores===flores[4]?6:8,giro=azar()*tau
  const ancha=8/n,copa=colores===flores[4]?.41:colores===flores[2]?.16:.26
  function punto(a,b,c,k){
   cerrada.push(b.x,b.y,b.z)
   return flor.punto(a,c,k)
  }
  for(let j=0;j<n;j++){
   const a=giro+j*tau/n,radial=offset(v(),eje,cos(a),otro,sin(a)),lado=normal.clone().cross(radial)
   const l=r*(.88+azar()*.19),clave=colores[j%3===0?1:0]
   // Bordes elevados, con un pliegue longitudinal y ápice redondeado.
   const inicio=flor.pos.length/3
   for(const [f,ancho,h] of [[0,0,0],[.57,.24*ancha,copa*.58],[.86,.21*ancha,copa],[1,.086*ancha,copa*1.12]]){
    for(const s of [-1,0,1]){
     const k=Math.abs(s)
     const abierta=f?offset(p,radial,f*l,lado,s*ancho*l,normal,(h+.064*k)*l):p
     const capullo=f?offset(p,radial,(.09+.18*sin(f*2.85))*l,lado,s*ancho*l*.49,normal,(f+.038*k)*l):p
     const i=punto(abierta,capullo,clave,.57+.53*f+.1*k)
     if(i>inicio+2&&s!==-1)flor.ind.push(i-4,i-1,i,i-4,i,i-3)
    }
   }
  }
  const centro=offset(p,normal,.154*r),arriba=offset(p,normal,.255*r)
  const base=punto(p,p,0x669049,.8)
  const o=punto(arriba,arriba,0xffcc43,1.3)
  for(let i=0;i<=10;i++){
   const a=tau*i/10,borde=offset(centro,eje,.233*r*cos(a),otro,.233*r*sin(a))
   const k=punto(borde,borde,i%2?0xe8821d:0xa45424,1)
   if(i)flor.ind.push(o,k-1,k,base,k,k-1)
  }
 }
 function mata(x,z,h,r,angulo,tono,base=-.13){
  const p=v(x,base,z)
  const color=flores[tono%flores.length]
  for(let i=0;i<10;i++){
   const a=i*2.4+azar()*.35,dir=polar(a)
   const q=offset(p,dir,r*(.5+azar()*.58))
   q.y+=h*(i<6?.74+azar()*.37:.42+azar()*.34)
   const medio=p.clone().lerp(q,.48);medio.y+=.048
   verde.tallo([p,medio,q],.012,0x53693c,.005,4)
   for(let j=1;j<=5;j++){
    const t=.127+.155*j,largo=r*(.45+azar()*.34)
    const origen=t<.48?p.clone().lerp(medio,t/.48):medio.clone().lerp(q,(t-.48)/.52)
    for(const s of [-1,1])hoja(origen,a+s*(.6+azar()),.05+azar()*.89,largo,largo*.245,verdes[Math.min(4,Math.floor(j*.39+azar()*2.46))])
   }
   if(i<6){
    for(let j=0;j<4;j++)hoja(q,a+j*1.57,-.55,.046,.013,0x43804b)
    corola(q,(.078+azar()*.05)*Math.min(1,h*1.35),color,angulo-.89+azar()*1.78)
   }
  }
 }
 function copa(p,r,tono){
  const c=verdes[tono]
  verde.huevo(p,r,.78*r,.91*r,c,8,(q,u,a)=>{
   q.multiplyScalar(1+.075*sin(3*a+u*6)+.058*cos(a*7))
   return q.y>.37?verdes[Math.min(4,tono+1)]:c
  })
  for(let j=0;j<24;j++){
   const a=2.39996*j,altura=azar()*1.77-.85
   const dir=polar(a),b=offset(p,dir,r*.93*Math.sqrt(1-altura*altura))
   b.y+=altura*r*.76
   for(let i=-1;i<=1;i+=2){
    const l=r*(.19+.23*azar())
    hoja(b,a+i*.84,.68*altura+.48*azar()-.1,l,l*.43,verdes[Math.min(4,Math.max(0,tono+Math.round(altura+.95*azar())))])
   }
  }
 }
 function arbol(x,z,h,i){
  const pie=v(x,-.18,z),medio=v(x+h*.03,h*.34,z-.07),alto=v(x-h*.034,h*.72,z+.16)
  const base=v(x+.02,.32,z)
  verde.tallo([pie,base,medio,alto],h*.038,corteza,h*.012,9)
  for(let j=0;j<9;j++){
   const a=j*tau/9,rumbo=polar(a)
   const q=medio.clone().lerp(alto,.08+.34*azar())
   verde.tallo([offset(pie,rumbo,h*.038),offset(base,rumbo,h*.029),
    offset(medio,rumbo,h*.019),offset(q,rumbo,h*.015)],.016,j%2?0x8e6a4a:0x553927,.006,3)
  }
  for(let j=0;j<7;j++){
   const a=i+j*2.4,dir=polar(a),origen=medio.clone().lerp(alto,j/7)
   const punta=offset(origen,dir,h*(.21+azar()*.115)*(1-.093*j))
   punta.y=h*(.54+.068*j+azar()*.083)
   const cruce=origen.clone().lerp(punta,.55);cruce.y-=h*.014
   cruce.x+=h*.024*sin(a);cruce.z+=h*.021*cos(a)
   verde.tallo([origen,origen.clone().lerp(cruce,.52),cruce,punta],h*.018,corteza,.025,7)
   const rd=h*(.13+azar()*.067),tono=1+(i%2)+Math.floor(j/5)
   copa(punta,rd,tono)
   const lateral=offset(cruce,polar(a+1.07),rd);lateral.y+=rd*(.65+.63*azar())
   verde.tallo([cruce,lateral],h*.012,corteza,.014,5)
   copa(lateral,rd*.65,tono)
  }
 }
 function hierba(x,z,angulo){
  const p=v(x,-.116,z)
  for(let j=0;j<12;j++){
   const a=j*2.4,l=.078+azar()*.16
   hoja(p,a,.35+azar()*1.96,l,.019,verdes[1+j%4])
  }
  if(azar()<.41)verde.huevo(offset(p,polar(angulo),.18),.16,.139,.113,0x978570,7)
 }
 function montar(){
  const ramas=verde.montar(padre,'Arboleda y arbustos')
  if(ramas)viento.animar(ramas)
  const petalos=flor.montar(padre,'Corolas del jardín')
  if(petalos){
   const geo=petalos.geometry
   const capullo=new T.BufferGeometry()
   capullo.setAttribute('position',new T.Float32BufferAttribute(cerrada,3))
   capullo.setIndex(geo.index);capullo.computeVertexNormals()
   geo.morphAttributes.position=[capullo.attributes.position]
   geo.morphAttributes.normal=[capullo.attributes.normal]
   petalos.updateMorphTargets()
   viento.animar(petalos)
  }
 }
 return {mata,arbol,hierba,montar}
}

export function crearJardin(raiz,patio){
 let semilla=49371
 const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 const viento=brisa()
 const valla=group(patio),laterales=group(raiz)
 const cedro=[0xad7551,0xbd8659,0xc99365,0xb67e55].map(wood)
 for(let i=0;i<72;i++){
  const z=-3.2+i*.226
  box(valla,cedro[Math.floor(azar()*4)],23.9,.59,z,.091,1.59+azar()*.045,.216,.011)
  for(const y of [.34,1.18])cyl(valla,0x70503a,23.852,y,z,.012,.008,.012,7).rotation.z=Math.PI/2
 }
 for(let i=0;i<9;i++){
  const z=-3.18+i*2.02
  box(valla,cedro[0],23.82,.66,z,.158,1.73,.14,.008)
  box(valla,cedro[2],23.82,1.53,z,.197,.056,.197,.009)
 }
 for(const y of [.215,1.425])box(valla,cedro[1],23.86,y,4.8,.166,.085,16.22,.01)
 // Separar los macizos evita enviar los dos laterales completos a la
 // GPU si miramos una única ventana. Los árboles tienen un lote aparte.
 const arboleda=jardin(patio,viento,azar)
 for(let i=0;i<7;i++)arboleda.arbol(25.5+azar()*3.3,-4+i*3.22,4.65+azar()*3.7,i)
 arboleda.montar()
 for(let tramo=0;tramo<4;tramo++){
  const fondo=jardin(patio,viento,azar)
  for(let i=tramo*6;i<tramo*6+6;i++){
   const z=-2.53+i*.652
   fondo.mata(22.61+azar()*.46,z,1.15+azar()*.63,.49,Math.PI,Math.floor(i/3))
   fondo.mata(21.6+azar()*.35,z+.28,.69+azar()*.51,.376,Math.PI,2+Math.floor(i/2))
   for(let j=0;j<3;j++)fondo.hierba(21.13+azar()*.2,z+j*.22,Math.PI)
  }
  fondo.montar()
 }
 box(valla,0x685139,22.45,-.143,4.8,2.93,.067,15.8)
 batch(valla)
 // Segunda línea de follaje para dar profundidad entre ramas y cerros.
 const lomas=new Malla()
 for(let i=0;i<31;i++){
  const p=v(34+azar()*6,.1, -15+i*1.43)
  lomas.huevo(p,3,2.9+azar()*3,2.3,[0x416852,0x527555,0x446356,0x6d8652][i%4],7)
 }
 const bosque=lomas.montar(patio,'Bosque al pie del cerro')
 bosque.raycast=()=>{};bosque.castShadow=false
 for(const s of [-1,1]){
  const z=4.8+s*6.44
  for(let tramo=0;tramo<4;tramo++){
   const lateral=jardin(laterales,viento,azar)
   for(let j=0;j<8;j++){
    const i=tramo*8+j,x=8.72+i*.69
    lateral.mata(x,z+s*(azar()-.5)*.75,.94+azar()*.72,.49,-s*Math.PI/2,Math.floor(i/3))
    for(let j=0;j<3;j++)lateral.hierba(x+j*.218,z-s*(.69+azar()*.23),-s*Math.PI/2)
   }
   lateral.montar()
  }
  const calle=jardin(raiz,viento,azar),arboles=jardin(raiz,viento,azar)
  for(let i=0;i<7;i++)arboles.arbol(5+i*3.94,z+s*(3.1+azar()*1.7),4.1+azar()*3,i)
  for(let i=0;i<6;i++)calle.mata(-.48-i*.496,4.8+s*5.6,.53,.219,-s*Math.PI/2,Math.floor(i/2),.69)
  calle.montar();arboles.montar()
 }
 function paso(dt,h,frente,quieto){
  const clima=intemperie(h,frente)
  viento.paso(dt,clima,quieto)
  return clima
 }
 // La cámara de portada mira la fachada. Las copas que sobresalen a
 // los costados permanecen, sin dibujar los macizos detrás de los muros.
 function portada(activa){
  laterales.visible=patio.visible=!activa
 }
 return {paso,animar:viento.animar,portada}
}
