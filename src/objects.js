import {registrarSoportes} from './feria/soportes.js'
import {regadera,trasplantador,empunadura} from './utensilios.js'
import {banda} from './cuidados/envases.js'
import {prepararMostrador} from './barrios/arquitectura.js'
import {macetas,maxBancales} from './bancales/catalogo.js'
import {sacoFlexible} from './sacos.js'
import {T,geom,group,batch,pi,rand,cyl,box,ring,tube,ball,beam,contact,standard,wood,lime,iron,green,pine,copper,clay,ivory,sign,writing} from './art.js'
import {testFurniture} from './level.js'
import {martillo} from './martillo.js'
import {terminarPieza} from './ceramica.js'
import {fondoCerrado} from './fondos.js'
const honey=wood(0xcd9564), oak=wood(0xaa774d), black=0x303634
function faucet(g){
 for(let s of [-1,1])for(let t of [-1,1])box(g,green,s*.4,.34,t*.25,.06,.68,.06)
 box(g,ivory,0,.63,0,.96,.13,.66,.04)
 for(let s of [-1,1]){
  box(g,ivory,s*.457,.755,0,.086,.237,.699,.022)
  box(g,ivory,0,.755,.31*s,.856,.237,.08,.022)
 }
 cyl(g,iron,0,.697,0,.061,.012);ring(g,copper,0,.7,0,.064,.008)
 tube(g,copper,[[0,.676,-.317],[0,1.23,-.317],[0,1.3,-.19],[0,1.23,-.035],[0,1.184,-.035]],.024)
 cyl(g,copper,0,1.207,-.035,.033,.024)
 cyl(g,iron,0,1.18,-.035,.031,.047)
 for(let s of [-1,1]){
  cyl(g,copper,s*.204,.934,-.311,.031,.14)
  box(g,s<0?0x558b94:clay,s*.204,1.01,-.31,.139,.041,.065,.016)
 }
 tube(g,iron,[[0,.62,0],[0,.24,0],[0,.13,.12],[0,.22,.23],[0,0,.29]],.05)
}
function fixture(o,type){
 const {node:g,w,d,id}=o,W=w/2,D=d/2
 const top=(height,mat=oak,t=.047)=>{box(g,mat,0,height-t/2,0,w,t,d,.008);o.h=height;o.shelves.push({y:height,clear:1.45,w:w-.02,d:d-.02})}
 if(type==='pileta'){o.once=true;o.fixed=false;o.h=1.35;faucet(g);g.rotation.y=pi;return}
 if(type==='cultivo'){
  box(g,0x593728,0,.024,0,w-.048,.042,d-.05)
  for(let j=0;j<7;j++)box(g,oak,0,.052,(j-3)*.102,w-.063,.021,.098)
  for(let s of [-1,1])for(let j=0;j<2;j++){
   let y=.083+j*.146
   box(g,honey,0,y,s*(D-.017),w,.142,.034,.005)
   box(g,oak,s*(W-.017),y,0,.034,.142,d-.072,.005)
   for(let t of [-1,1]){
    box(g,iron,t*(W-.051),y,s*(D-.049),.043,.144,.046)
    ball(g,iron,t*(W-.05),y,s*D,.011)
   }
  }
  o.h=.31;o.shelves.push({y:.063,clear:1,w:w-.16,d:d-.16});return
 }
 if(type==='caja'||type==='exhibidor'||type==='vitrina'){
  const h=type==='caja'?1.04:type==='vitrina'?.67:.79
  let mat=type==='vitrina'?0x9c5841:green
  box(g,iron,0,.065,0,w-.145,.13,d-.15,.009)
  box(g,mat,0,h/2,0,w-.082,h-.108,d-.082,.017)
  for(let s of [-1,1]){
   for(let j=0;j<Math.floor(w/.164);j++)box(g,pine,j*.164-W+.123,h*.49,s*(D-.036),.03,h-.26,.019,.005)
   for(let j=0;j<Math.floor(d/.164);j++)box(g,mat,s*(W-.036),h*.49,j*.164-D+.123,.019,h-.26,.115,.005)
   for(let y of [.134,h-.128]){
    box(g,copper,0,y,s*(D-.029),w-.062,.016,.018)
    box(g,copper,s*(W-.029),y,0,.018,.016,d-.062)
   }
  }
  top(h,honey,.085)
  if(type==='caja'){
   box(g,wood(0xe7b67d),-W+.015,h-.046,0,.043,.064,d-.012,.018)
   // Panel de latón del frente.
   sign(g,-W+.015,.52,0,1.07,.183,-pi/2,writing('SEGUNDA HOJA')).name='Placa del mostrador'
  }
  return
 }
 let metal=id==='estante-bajo'?oak:type==='mesa'?black:type==='repisa'?green:oak
 const shelf=type==='repisa',back=id==='repisa-fondo'
 const heights=id==='estante-bajo'?[.19,.75]:shelf?(back?[.205,.72,1.235]:[.21,.65,1.09,1.53]):[type==='mesa'?.85:.76]
 const H=heights.at(-1)
 for(let s of [-1,1])for(let t of [-1,1]){
  let x=s*(W-.054),z=t*(D-.05)
  box(g,metal,x,H*.5,z,.051,H-.026,.051,.004)
  box(g,metal,x,.012,z,.089,.024,.089,.003)
  contact(g,x,0,z,.37,.37)
 }
 for(let s of [-1,1]){
  box(g,metal,s*(W-.054),.23,0,.044,.044,d-.11)
  box(g,metal,0,H-.074,s*(D-.052),w-.10,.06,.045)
 }
 if(shelf){
  beam(g,metal,[-W+.06,.18,-D+.034],[W-.06,H-.065,-D+.034],.025)
  beam(g,metal,[W-.06,.18,-D+.04],[-W+.06,H-.065,-D+.04],.025)
 }else box(g,metal,0,.23,0,w-.11,.045,.045)
 for(let [i,h] of heights.entries()){
  top(h,type==='mesa'?black:honey)
  let p=o.shelves.at(-1)
  if(shelf){p.clear=heights[i+1]?heights[i+1]-h-.08:1.29;p.w=w-.18;p.d=d-.102}
  if(i===heights.length-1&&shelf)o.shelves.at(-1).clear=1.24
 }
}
function lathe(g,c,profile,segments=40){
 let geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),segments)
 let mat=c.isMaterial?c:standard(c)
 mat.side=T.DoubleSide
 return geom(g,geo,mat)
}
// Plato de una pieza con anillo de apoyo.
function saucer(o){
 const r=o.w/2
 const mesh=lathe(o.node,0x343837,[
  [0,.002],[r*.67,.002],[r*.69,0],[r*.75,0],[r*.77,.002],
  [r*.864,.002],[r*.892,.004],[r*.989,.022],[r,.026],[r*.984,.028],
  [r*.952,.028],[r*.934,.026],[r*.861,.011],[r*.826,.008],[0,.008]
 ],80)
 mesh.name='Plato de una pieza'
 ring(o.node,0x4f5351,0,.0088,0,r*.788,.00135,64)
 o.shelves.push({y:.008,clear:.55,w:r*1.61,d:r*1.61,mode:'plato'})
 o.bodyH=o.h;o.pot='plato'
}
function pot(o,line){
 if(line==='plato')return saucer(o)
 const {node:g,w,h}=o,r=w/2
 let c={greda:0xc65c34,basalto:0x333534,trenza:0xd4a46c,pliegue:0xfffcf3,surco:0xf7e7cc,cacao:0x75513e,patio:0x536356,balde:0x508581}[line]
 let b=r*({greda:.68,pliegue:.71,patio:.76,cacao:.68}[line]||.84)
 let lip=line==='greda'?.91:.97
 let section=fondoCerrado(
  [[b,0],[b+.002,h*.016],[b+.003,h*.042],[b+.002,h*.063],
   [r*lip,h*.824],[r*lip-.001,h*.836],[r*lip,h*.85],[r*.98,h*.861],[r,h*.887],
   [r,h*.963],[r*.994,h*.982],[r*.978,h*.996],[r*.956,h]],
  [[r*.924,h],[r*.906,h*.991],[r*.89,h*.974],[r*lip-.005,h*.85],[b-.005,.008]],
  line!=='balde'&&line!=='trenza')
 if(line==='pliegue')section=fondoCerrado([[b,0],[r,h*.51],[r*.85,h]],[[r*.785,h],[r*.92,h*.51],[b-.01,.008]])
 if(line==='cacao'||line==='surco'){
  const perfil=Array.from({length:line==='surco'?73:19},(_,i)=>{
   const u=i/(line==='surco'?72:18),d=1-(1-b/r)*(1-u)**(line==='surco'?1.3:3.8)
   return [r*(d-(line==='surco'?.016*(1-Math.cos(u*36*pi)):.025*u**6)),u*h*.964]
  })
  section=fondoCerrado([...perfil,[r*.997,h*.978],[r*.976,h]],[[r*.923,h],[r*.902,h*.985],[r*.899,h*.46],[b-.009,.008]])
 }
 const pieza=lathe(g,standard(c,{flatShading:line==='pliegue'}),section,line==='pliegue'?12:56)
 terminarPieza(pieza,line,h)
 if(line==='trenza'){
  for(let i=1;i<17;i++)ring(g,i%2?0xc59257:0xd9ae75,0,i*h/17,0,r*(.85+.009*i),Math.min(.009,h/17))
  for(let j=0;j<72;j++){
   let a=j*pi/36
   tube(g,j%2?0xad7844:0xe3ba83,Array.from({length:9},(_,k)=>{
    let rad=r*(.846+.02*k)+.007
    return [Math.cos(a+.063*k)*rad,.012+(h-.02)*k/8,Math.sin(a+.063*k)*rad]}),.0037,10)
  }
 }
 if(['trenza','patio'].includes(line))for(let s of [-1,1])
  tube(g,c,[[s*r,h*.8,-.053],[s*r,h+.055,-.045],[s*r,h+.064,.04],[s*r,h*.8,.06]],.009)
 if(line==='balde'){
  const y=h+.15
  for(const s of [-1,1]){
   tube(g,iron,[[s*(r-.008),h-.05,0],[s*(r+.007),h+.047,0],[s*.133,y-.024,0],[s*.088,y,0],[s*.051,y,0]],.005,22)
   cyl(g,copper,s*(r-.004),h-.05,0,.013,.019).rotation.z=pi/2
   cyl(g,iron,s*.056,y,0,.020,.008).rotation.z=pi/2
  }
  empunadura(g,0,y,.108)
  for(const [altura,radio] of [[.014,b+.001],[h*.77,r*.96],[h*.966,r]])ring(g,green,0,altura,0,radio,.004,42)
  ring(g,0xe3ac64,0,h,0,r*.957,.003,42)
  for(let i=0;i<8;i++){
   const r0=b-.007+(r*.97-b)*(.095+i*.115)
   box(g,ivory,0,.024+i*.026,-r0,i%2?.027:.047,.0025,.004)
  }
 }
 if(line==='trenza'||line==='greda')o.shelves.push({y:line==='greda'?h*.24:.008,clear:.55,w:w*.91,d:w*.91,mode:line})
 o.pot=line;o.bodyH=h
 if(['trenza','patio'].includes(line)){o.h+=.074;o.w+=.022}
 if(line==='balde')o.h+=.17
}
function item(o,type){
 const g=o.node
 if(type==='notebook'){
  box(g,0x293937,0,.011,0,.259,.022,.367,.008)
  box(g,0x76847e,0,.026,0,.258,.013,.365,.006)
  ball(g,ivory,0,.033,0,.017,.002,.011)
 }else if(type==='registro'){
  box(g,iron,0,.062,0,.39,.124,.41,.026)
  box(g,0x799280,0,.17,0,.313,.16,.34,.032)
  box(g,green,-.103,.27,0,.1,.146,.34,.022)
  box(g,0x263136,-.155,.28,0,.01,.08,.261)
  for(let j=0;j<5;j++)for(let k=0;k<3;k++)box(g,j===4?clay:ivory,.018+k*.045,.254,.056*(j-2),.036,.017,.044,.006)
  cyl(g,ivory,-.1,.339,0,.043,.214).rotation.x=pi/2
 }else if(type==='regadera'){
  regadera(g)
 }else if(type==='martillo'){
  o.mango=martillo(g)
 }else if(type==='pala'){
  trasplantador(g)
 }else if(type==='aspersor'){
  // Cuello de 36 mm, tope para la palma, boquilla y palanca independiente.
  lathe(g,0xe7d29f,[[0,0],[.046,0],[.053,.006],[.055,.021],[.053,.084],[.046,.099],[.023,.115],
   [.018,.124],[.018,.185],[.021,.201],[.021,.221],[0,.221]])
  ring(g,0xd1b279,0,.012,0,.052,.002)
  banda(g,'agua',0x346556,.0554,.052,.061)
  ring(g,copper,0,.193,0,.02,.002)
  for(let i=0;i<5;i++)ring(g,0xc9aa71,0,.128+i*.012,0,.018,.0012,20)
  for(let i=0;i<5;i++)box(g,green,0,.032+.011*i,-.0545,i%2?.012:.02,.0015,.002)
  cyl(g,pine,0,.213,0,.025,.016)
  for(let a=0;a<16;a++)cyl(g,green,.024*Math.sin(a*pi/8),.213,.024*Math.cos(a*pi/8),.0015,.014)
  box(g,clay,.007,.237,0,.122,.039,.044,.012)
  box(g,0x9f472b,-.033,.223,0,.043,.011,.041,.005)
  cyl(g,iron,.074,.237,0,.015,.023).rotation.z=pi/2
  cyl(g,copper,.086,.237,0,.009,.003).rotation.z=pi/2
  cyl(g,iron,.088,.237,0,.003,.002).rotation.z=pi/2
  cyl(g,iron,.044,.22,0,.006,.048).rotation.x=pi/2
  o.trigger=group(g,.044,.220,0)
  o.trigger.name='Gatillo'
  box(o.trigger,green,0,-.027,0,.012,.06,.023,.005)
  box(o.trigger,pine,.002,-.054,0,.016,.012,.024,.005)
  o.trigger.rotation.z=.31
 }else if(type==='bandeja'){
  // Una sola placa tapa las doce celdas y las uniones entre ellas.
  box(g,black,0,.003,0,o.w,.006,o.d,.002)
  for(const s of [-1,1]){
   box(g,green,s*.177,.087,0,.006,.014,.27,.002)
   box(g,green,0,.087,s*.132,.36,.014,.006,.002)
   for(let i=0;i<4;i++)box(g,0x77a287,(i-1.5)*.089,.091,s*.135,.028,.005,.002)
  }
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
   let a=group(g,(j-1.5)*.089,0,(k-1)*.089)
   lathe(a,black,[[.038,.005],[.059,.087],[.063,.091],[.061,.095],[.055,.095],[.034,.005]],4).rotation.y=pi/4
  }
 }else if(type==='saco'){
  sacoFlexible(g,{ancho:o.w,alto:o.h,fondo:o.d})
 }else pot(o,type)
}
export function objects(scene){
 const all=new Map
 const modelos=new Map()
 function make(id,parent,w,h,d,x,z,kind,type,level=0){
  const node=group(parent?.node||scene,x,parent?.shelves[level].y||0,z)
  const o={id,node,parent,level,w,h,d,kind,type,shelves:[]};all.set(id,o);node.name=id
  if(kind==='large')fixture(o,type);else item(o,type)
  if(o.trigger)o.trigger.removeFromParent()
  batch(node)
  if(o.trigger)node.add(o.trigger)
  o.shade=contact(node,0,0,0,w*1.72,d*1.72,kind==='large'?.5:.7)
  return o
 }
 for(let f of testFurniture)make(f.id,null,f.anchoX,0,f.fondoZ,f.x+f.anchoX/2,f.z+f.fondoZ/2,'large',f.tipo)
 // Reservas fuera de la escena hasta su primera instalación desde Decoración.
 for(const [id,w,d] of [['estante-bajo',1.46,.54],['estante-alto',1.04,.48]]){
  const o=make(id,null,w,0,d,12,4,'large','repisa')
  o.ampliable=true;o.node.visible=false
 }
 const add=(id,type,parent,x,z,w,h,d=w,level=0)=>make(id,all.get(parent),w,h,d,x,z,'small',type,level)
 add('pc','notebook','escritorio',0,.24,.26,.033,.37)
 add('caja','registro','mostrador',0,.42,.39,.39,.41)
 for(let i=0;i<4;i++)add('vivero-'+i,'greda','meson',i<2?-.11:.115,(i%2?-.03:.21),.171,.153)
 add('almaciguero','bandeja','meson',0,-.336,.36,.095,.27).node.rotation.y=pi/2
 add('saco','saco','repisa-fondo',-.62,0,.36,.34,.18,0)
 add('spray','aspersor','repisa-fondo',.64,0,.178,.257,.121,2)
 add('pala','pala','repisa-fondo',-.57,0,.44,.063,.128,2)
 add('martillo','martillo','escritorio',0,-.35,.39,.066,.22)
 add('regadera','regadera','repisa-fondo',0,0,.589,.355,.235,0)
 add('balde','balde','repisa-fondo',.625,0,.315,.27,.315,0)
 add('patio','patio',null,10.48,1.21,.401,.419)
 add('plato','plato','isla-1',-.51,.18,.306,.028)
 add('negra','basalto','plato',0,0,.23,.203)
 add('funda','trenza','isla-1',.36,-.08,.325,.238)
 add('surco','surco','vitrina-1',0,.32,.274,.25)
 add('pliegue','pliegue','vitrina-2',0,-.35,.279,.155)
 for(let j=0;j<3;j++)add('cacao-'+j,'cacao','repisa-frontal-1',-.325+j*.298,0,.19,.158,.19,1)
 add('surco-mini','surco','repisa-frontal-2',-.27,0,.179,.162,.179,2)
 add('vivero-4','greda','mostrador',-.12,-.78,.171,.153)
 for(let j=0;j<3;j++){
  add('arcilla-'+j,'greda','vitrina-1',.03,-.72+.21*j,.151,.146)
  add('marron-'+j,'cacao','vitrina-2',0,.06+j*.26,.175,.16)
 }
 add('marfil','surco','repisa-frontal-3',.196,0,.249,.235,.249,1)
 add('crema','surco','repisa-frontal-3',-.127,0,.199,.18,.199,1)
 add('grafito','basalto','repisa-frontal-0',.18,0,.21,.18,.21,2)
 add('canasto','trenza','isla-1',.737,-.154,.241,.186)
 // El controlador registra todas las bases una sola vez. Las piezas de
 // campaña se activan únicamente en su sede y conservan su apoyo al guardar.
 for(let n=1;n<=maxBancales;n++){
  const id='bancal-'+n,node=group(scene,12,0,4)
  node.name=id;node.visible=false
  all.set(id,{id,node,parent:null,level:0,w:.8,d:.8,h:.31,kind:'large',type:'cultivo',shelves:[],
   fixed:true,indiceBancal:n,ampliable:true,shade:contact(node,0,0,0,1.1,1.1,.5)})
 }
 for(const p of macetas){
  // Reservar el soporte para el plano. La cerámica, los tejidos y las
  // asas comparten malla por modelo y nacen al exponerse o comprarse.
  const node=group(scene,12,0,4)
  node.visible=false;node.name=p.id
  const o={id:p.id,node,parent:null,level:0,w:p.w,h:p.h,d:p.w,kind:'small',type:p.tipo,ampliable:true,shelves:[]}
  if(['trenza','greda'].includes(p.tipo))o.shelves.push({y:p.tipo==='greda'?p.h*.24:.008,
   clear:.55,w:p.w*.91,d:p.w*.91,mode:p.tipo})
  o.muestra=()=>{
   const k=p.tipo+p.v
   if(!modelos.has(k)){
    const modelo={node:new T.Group(),w:p.w,h:p.h,shelves:[]}
    pot(modelo,p.tipo);batch(modelo.node);modelos.set(k,modelo)
   }
   return modelos.get(k)
  }
  o.materializar=()=>{
   if(!o.shade){
    const a=o.muestra()
    o.w=a.w;o.h=a.h;o.bodyH=a.bodyH
    node.add(a.node.clone())
    o.shade=contact(node,0,0,0,p.w*1.72,p.w*1.72,.7)
   }
   o.pot=p.tipo
  }
  all.set(o.id,o)
 }
 registrarSoportes(all,scene)
 prepararMostrador(all.get('mostrador'))
 const wear=all.get('isla-1').node
 for(let i=0;i<3;i++)ring(wear,0x9a6c49,.31-i*.264,.79,.31-i*.19,.088+i*.012,.0019)
 let tag=box(wear,ivory,.735,.792,.267,.222,.002,.103);tag.rotation.y=.26
 let t=sign(wear,.735,.794,.267,.218,.081,.26,writing('reservada','#563f36','italic Georgia'));t.rotation.order='YXZ';t.rotation.x=-pi/2
 return all
}
