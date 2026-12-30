import {ampolletas,campana,circuito,radioTecho} from './fotones/ampolletas.js'
import {circuitosTecho} from './fotones/filas.js'
import {prepararSalones} from './barrios/arquitectura.js'
import {T,pi,group,box,cyl,tube,batch,glass,pane,wood,lime,lacado,metal,green,pine,ivory,rand,sign,writing} from './art.js'
import {pintura,tabla} from './fachada/molduras.js'
import {shop,panes,doors} from './level.js'
import {invernadero} from './expansion/estructura.js'
const verde=lacado(green),pino=lacado(pine),paneles=[lacado(0x789787),lacado(0x7a9a8a)]
const cobre=metal(0xc88044),laton=metal(0xeab565)

// La bisagra mueve el paño más allá del tabique. Comparte la luz con
// la cubierta, pero la lluvia nunca alcanza los cristales interiores.
const interior=glass.clone()
interior.uniforms.day=glass.uniforms.day
interior.uniforms.lluvia.value=0

// Filete de esmalte en los paños de la vitrina.
function botanical(g,z0,z1){
 const gold=0xf7db9c
 for(let z of [z0+.145,z1-.145]){
  box(g,gold,-.009,1.313,z,.007,1.396,.009)
 }
 for(let y of [.615,2.011])box(g,gold,-.009,y,(z0+z1)/2,.007,.009,z1-z0-.29)
 if(z0<2)sign(g,-.012,1.573,(z0+z1)/2,1.43,.116,-pi/2,writing('F L O R E R Í A','#fff0c3'))
}
function entry(g,x,z0,z1,front){
 let mid=(z0+z1)/2,w=z1-z0,c=front?verde:pino
 const low=front?.41:.53,top=front?2.48:2.77
 box(g,front?verde:ivory,x,low/2,mid,.13,low,w)
 const cristal=pane(g,x,(low+top)/2,mid,w,top-low,pi/2)
 if(!front)cristal.material=interior
 for(let y of [low,top,top-.46])box(g,c,x,y,mid,.148,.067,w)
 for(let z of [z0,z1])box(g,c,x,(low+top)/2,z,.155,top-low,.078)
 for(let j=1;j<4;j++)box(g,c,x,top-.23,z0+j*w/4,.084,.46,.034)
 box(g,wood(0xc09467),x,low+.01,mid,.24,.055,w+.06,.012)
 if(front){
  botanical(g,z0,z1)
  box(g,0x446958,-.071,.213,mid,.024,.246,w-.19,.012)
  box(g,verde,-.089,.213,mid,.026,.205,w-.24)
 }
}
function salon(g){
 const white=lime(0xf3e4cd)
 box(g,0x533a29,4.2,-.065,4.8,8.4,.112,9.6)
 for(let j=0;j<48;j++){
  let x=0
  while(x<8.399){
   let len=Math.min(8.4-x,(x===0?.65:2.2)+rand()*2)
   if(8.4-x-len<.24)len=8.4-x
   tabla(g,[0xd9a679,0xd3a679,0xe3b78d,0xd6a173,0xdcb083][j%3===1?1:Math.floor(rand()*5)],x+len/2,.1+j*.2,len)
   x+=len
  }
 }
 for(let s of [-1,1]){
  let z=4.8+s*4.8
  box(g,white,4.2,1.55,z+s*.06,8.4,3.1,.12)
  for(let [y,h] of [[.12,.24],[2.99,.12],[1,.065]])box(g,verde,4.2,y,z-s*.04,8.4,h,.09)
  for(let i=0;i<24;i++)box(g,paneles[i%2],.173+.35*i,.57,z-s*.02,.342,.78,.046,.003)
 }
 for(let front of [true,false]){
  let x=front?0:shop.anchoX,c=front?verde:white,top=front?2.48:2.77
  for(let [a,b] of front?[[0,.42],[3.46,3.9],[5.7,6.14],[9.18,9.6]]:[[0,.6],[3.95,4.45],[7.6,7.95],[9.25,9.6]])
   box(g,c,x,1.55,(a+b)/2,.157,3.1,b-a)
  box(g,c,x,(top+3.1)/2,4.8,.19,3.1-top,9.6)
  for(let p of panes.filter(p=>p.x===x))entry(g,x,p.desdeZ,p.hastaZ,front)
  const door=doors[front?0:1]
  for(let z of [door.zInicio,door.zFin])box(g,verde,x,1.23,z,.19,2.46,.079)
  box(g,verde,x,2.43,(door.zInicio+door.zFin)/2,.19,.087,door.zFin-door.zInicio)
  if(!front)box(g,white,x,2.61,8.6,.14,.34,1.3)
 }
 for(let z of [.2,3.68,5.92,9.4]){
  box(g,pino,-.1,1.25,z,.18,2.5,.29,.014)
  box(g,verde,-.193,1.28,z,.03,1.9,.19,.008)
  for(let [y,h] of [[.15,.3],[.36,.07],[2.38,.14],[2.47,.08]])box(g,verde,-.125,y,z,.24,h,.4,.009)
 }
 // Vetas de humedad en el zócalo del local original.
 for(let i=0;i<64;i++){
  let x=.25+rand()*7.9,h=.012+rand()**4*.125
  box(g,0xd5c2a2,x,1.032+h/2,9.597,.008+rand()*.035,h,.003)
 }
 box(g,pintura(0x245648,false),-.097,2.847,4.8,.20,.777,9.67)
 for(let y of [2.51,3.18])box(g,0xe0ba75,-.20,y,4.8,.018,.017,9.53)
 for(let y of [2.46,3.25,3.34])box(g,pino,-.119,y,4.8,.38,.088,9.75,.012)
 sign(g,-.221,1.339,3.68,.216,.137,-pi/2,writing('147','#efd299'))
}
// Las luces de ambiente están en el centro de cada sala. En el cielo raso
// sustituir su punto caliente por el rebote tenue de las seis campanas.
function cieloRaso(g,filas,centros){
 const cielo=group(g),base=wood(0xab805d)
 box(cielo,lime(0xf3e4cd),4.2,3.18,4.8,8.53,.16,9.72)
 for(const x of [1.55,4.2,6.85])box(cielo,base,x,3.046,4.8,.144,.13,9.6,.009)
 batch(cielo)
 const focos=centros.flat().map(([x,,z])=>new T.Vector2(x,z))
 const reflejar=shader=>{
  shader.uniforms.focos={value:focos}
  shader.uniforms.izquierda=filas[0].encendido
  shader.uniforms.derecha=filas[1].encendido
  shader.uniforms.dia=filas[0].claridad
  shader.vertexShader='varying vec3 techo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   techo=(modelMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader='varying vec3 techo;uniform vec2 focos[6];uniform float izquierda,derecha,dia;\n'+
   shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    if(techo.y<3.11){
     float rebote=0.;
     for(int i=0;i<6;i++){
      vec2 d=techo.xz-focos[i];
      rebote+=(i<3?izquierda:derecha)/(1.+dot(d,d)*1.6);
     }
     reflectedLight.directDiffuse=diffuseColor.rgb*vec3(1.,.60,.29)*rebote*(.275-.195*dia);
     reflectedLight.directSpecular=vec3(0.);
    }`)
 }
 for(const m of cielo.children)m.material.onBeforeCompile=reflejar
}
export function makeBuilding(scene){
 const g=group(scene),lamps=circuito()
 salon(g)
 const filas=circuitosTecho(lamps).tienda
 const centros=[2.26,7.34].map(z=>[1.8,4.48,7.1].map(x=>[x,2.522,z]))
 for(const fila of centros)for(const p of fila)campana(g,...p)
 batch(g)
 cieloRaso(g,filas,centros)
 centros.forEach((p,i)=>ampolletas(g,filas[i],p,radioTecho,'campana'))
 let leaves=[]
 for(let d of doors)for(let [j,z] of d.bisagrasZ.entries()){
  let pivot=group(scene,d.x,0,z),s=j?-1:1,w=(d.zFin-d.zInicio)/d.hojas
  let leaf=group(pivot,0,0,s*w/2),c=d.id==='calle'?verde:pino
  for(let a of [-1,1]){
   box(leaf,c,0,1.2,a*(w/2-.04),.081,2.4,.08,.009)
   if(a===1)for(let y of [.32,1.15,1.98])cyl(leaf,cobre,.043,y,-s*w/2,.023,.13)
   let u=s*(w/2-.145)
   tube(leaf,laton,[[a*.037,.94,u],[a*.107,.96,u],[a*.107,1.38,u],[a*.037,1.4,u]],.019)
   box(leaf,cobre,a*.041,1.15,u,.009,.39,.071,.004)
  }
  for(let [y,h] of [[.16,.32],[2.344,.112],[1.92,.049]])box(leaf,c,0,y,0,.083,h,w-.15,.006)
  const cristal=pane(leaf,0,1.304,0,w-.15,1.984,pi/2)
  cristal.name='Vidrio de la hoja'
  if(d.id==='servicio')cristal.material=interior
  box(leaf,cobre,0,.075,0,.088,.054,w-.2,.003)
  batch(leaf);leaves.push({pivot,leaf,x:d.x,z,s,w,door:d.id})
 }
 const salonActivo=prepararSalones(g)
 scene.plantaLocal=sede=>{
  salonActivo(sede)
 }
 const galeria=invernadero(g,lamps)
 return {g,leaves,lamps,galeria}
}
