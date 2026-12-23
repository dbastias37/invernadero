import {SuperficieReflectante} from './materiales/mapas.js'
import {tejer,remates} from './materiales/yute.js'
import {modelo as objetoDetallado} from './estudio/objetos/modelos.js'
import {registrarSoportes} from './feria/soportes.js'
import {regadera,trasplantador,empunadura} from './utensilios.js'
import {prepararMostrador} from './barrios/arquitectura.js'
import {macetas,maxBancales} from './bancales/catalogo.js'
import {sacoFlexible} from './sacos.js'
import {T,geom,group,batch,pi,rand,cyl,box,ring,tube,ball,beam,contact,standard,wood,metal,esmaltado,lacado,loza,green,pine,clay,ivory,sign,writing} from './art.js'
import {testFurniture} from './level.js'
import {martillo} from './martillo.js'
import {terminarPieza} from './ceramica.js'
import {fondoCerrado} from './fondos.js'
const honey=wood(0xcd9564), oak=wood(0xaa774d), black=0x303634
const hierro=metal(0x435050),cobre=metal(0xd99554),laton=metal(0xedbb70)
const perno=esmaltado(0xe3ac64)
const acero=metal(0x364948,.28,.48),estructura=esmaltado(0x286251),porcelana=loza(0xf6e9d7)
const verde=lacado(green),salvia=lacado(pine),terracota=lacado(0x99553e),teja=lacado(0xb86e51)
const tableros=[honey,wood(0xd7a375),wood(0xd49a67),wood(0xc99161),wood(0xdca777)]
const nogal=wood(0x7c4930)

// Tablas sobre una base continua. El bisel queda dentro del volumen del
// mueble y la superficie de apoyo conserva la altura exacta de la repisa.
function cubierta(g,w,d,y,t){
 const longitudinal=w>=d,ancho=Math.min(w,d),n=Math.max(2,Math.round(ancho/.215))
 const paso=ancho/n
 box(g,oak,0,y-(t+.015)/2,0,w-.002,t-.015,d-.002,.005)
 for(let i=0;i<n;i++){
  const centro=paso*(i-(n-1)*.5),mat=tableros[(i+Math.floor(y*19))%tableros.length]
  box(g,mat,longitudinal?0:centro,y-.008,longitudinal?centro:0,
   longitudinal?w:paso-.0008,.016,longitudinal?paso-.0008:d,.0024)
 }
 if(t>.06){
  box(g,nogal,0,y-t+.011,0,w,.013,d,.004)
  box(g,honey,0,y-t+.019,0,w,.005,d,.002)
 }
}
function faucet(g){
 for(let s of [-1,1])for(let t of [-1,1])box(g,estructura,s*.4,.34,t*.25,.06,.68,.06)
 box(g,porcelana,0,.63,0,.96,.13,.66,.04)
 for(let s of [-1,1]){
  box(g,porcelana,s*.457,.755,0,.086,.237,.699,.022)
  box(g,porcelana,0,.755,.31*s,.856,.237,.08,.022)
 }
 cyl(g,hierro,0,.697,0,.061,.012);ring(g,cobre,0,.7,0,.064,.008)
 tube(g,cobre,[[0,.676,-.317],[0,1.23,-.317],[0,1.3,-.19],[0,1.23,-.035],[0,1.184,-.035]],.024)
 cyl(g,laton,0,.886,-.317,.052,.032,.055,32)
 ring(g,laton,0,1.217,-.035,.033,.003)
 cyl(g,cobre,0,1.207,-.035,.033,.024)
 cyl(g,hierro,0,1.18,-.035,.031,.047)
 for(let s of [-1,1]){
  cyl(g,laton,s*.204,.88,-.311,.05,.019,.054,32)
  cyl(g,cobre,s*.204,.934,-.311,.031,.14)
  box(g,s<0?0x558b94:clay,s*.204,1.01,-.31,.139,.041,.065,.016)
 }
 for(let i=0;i<6;i++){
  const t=i*pi/3
  cyl(g,0x182523,.032*Math.cos(t),.704,.032*Math.sin(t),.008,.002,.008,10)
 }
 tube(g,hierro,[[0,.62,0],[0,.24,0],[0,.13,.12],[0,.22,.23],[0,0,.29]],.05)
}
function fixture(o,type){
 const {node:g,w,d,id}=o,W=w/2,D=d/2
 const top=(height,mat,t=.047)=>{
  if(mat===honey)cubierta(g,w,d,height,t)
  else box(g,mat,0,height-t/2,0,w,t,d,.008)
  o.h=height;o.shelves.push({y:height,clear:1.45,w:w-.02,d:d-.02})
 }
 if(type==='pileta'){o.once=true;o.fixed=false;o.h=1.35;faucet(g);g.rotation.y=pi;return}
 if(type==='cultivo'){
  box(g,0x593728,0,.024,0,w-.048,.042,d-.05)
  for(let j=0;j<7;j++)box(g,oak,0,.052,(j-3)*.102,w-.063,.021,.098)
  for(let s of [-1,1])for(let j=0;j<2;j++){
   let y=.083+j*.146
   box(g,honey,0,y,s*(D-.017),w,.142,.034,.005)
   box(g,oak,s*(W-.017),y,0,.034,.142,d-.072,.005)
   for(let t of [-1,1]){
    box(g,hierro,t*(W-.051),y,s*(D-.049),.043,.144,.046)
    ball(g,hierro,t*(W-.05),y,s*D,.011)
   }
  }
  o.h=.31;o.shelves.push({y:.063,clear:1,w:w-.16,d:d-.16});return
 }
 if(type==='caja'||type==='exhibidor'||type==='vitrina'){
  const h=type==='caja'?1.04:type==='vitrina'?.67:.79
  const mat=type==='vitrina'?terracota:verde,relieve=type==='vitrina'?teja:salvia
  box(g,hierro,0,.065,0,w-.145,.13,d-.15,.009)
  box(g,mat,0,h/2,0,w-.082,h-.108,d-.082,.017)
  for(const s of [-1,1]){
   const nx=Math.max(2,Math.round((w-.16)/.164)),nz=Math.max(2,Math.round((d-.16)/.164))
   for(let j=0;j<=nx;j++)box(g,relieve,(j/nx-.5)*(w-.16),h*.5,s*(D-.036),.03,h-.27,.019,.005)
   for(let j=0;j<nz;j++)box(g,relieve,s*(W-.036),h*.5,((j+.5)/nz-.5)*(d-.16),.019,h-.27,(d-.16)/nz-.012,.005)
   for(const y of [.134,h-.128]){
    box(g,cobre,0,y,s*(D-.029),w-.062,.016,.018,.003)
    box(g,cobre,s*(W-.029),y,0,.018,.016,d-.062,.003)
    for(const t of [-1,1])ball(g,laton,s*(W-.018),y,t*(D-.072),.004,.005,.005,8)
   }
  }
  top(h,honey,.085)
  if(type==='caja'){
   // Placa enmarcada. El nombre editable se mantiene por delante del lacado.
   box(g,laton,-W+.022,.52,0,.012,.249,1.201,.006)
   box(g,verde,-W+.015,.52,0,.006,.231,1.181,.003)
   for(const s of [-1,1])ball(g,laton,-W+.011,.52,s*.563,.005,.009,.009,10)
   sign(g,-W+.010,.52,0,1.07,.183,-pi/2,writing('INVERNADERO')).name='Placa del mostrador'
  }
  return
 }
 const soporte=id==='estante-bajo'?oak:type==='mesa'?acero:type==='repisa'?estructura:oak
 const remache=soporte===estructura?perno:cobre
 const shelf=type==='repisa',back=id==='repisa-fondo'
 const heights=id==='estante-bajo'?[.19,.75]:shelf?(back?[.205,.72,1.235]:[.21,.65,1.09,1.53]):[type==='mesa'?.85:.76]
 const H=heights.at(-1)
 for(let s of [-1,1])for(let t of [-1,1]){
  let x=s*(W-.054),z=t*(D-.05)
  box(g,soporte,x,H*.5,z,.051,H-.026,.051,.004)
  box(g,soporte,x,.012,z,.089,.024,.089,.003)
  contact(g,x,0,z,.37,.37)
 }
 for(let s of [-1,1]){
  box(g,soporte,s*(W-.054),.23,0,.044,.044,d-.11)
  box(g,soporte,0,H-.074,s*(D-.052),w-.10,.06,.045)
 }
 if(shelf){
  beam(g,soporte,[-W+.06,.18,-D+.034],[W-.06,H-.065,-D+.034],.025)
  beam(g,soporte,[W-.06,.18,-D+.04],[-W+.06,H-.065,-D+.04],.025)
 }else box(g,soporte,0,.23,0,w-.11,.045,.045)
 for(let [i,h] of heights.entries()){
  top(h,type==='mesa'?acero:honey)
  if(shelf)for(const s of [-1,1])for(const t of [-1,1]){
   const x=s*(W-.054),z=t*(D-.05)
   box(g,soporte,x,h-.064,z,.064,.034,.064,.004)
   cyl(g,remache,x,h-.064,z+t*.031,.008,.005,.008,10).rotation.x=pi/2
  }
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
 const pieza=lathe(g,line==='balde'?esmaltado(c):new SuperficieReflectante({color:c,flatShading:line==='pliegue'}),section,line==='pliegue'?12:56)
 terminarPieza(pieza,line,h)
 if(line==='trenza'){
  tejer(pieza,h)
  remates(g,h,r,b)
 }
 if(line==='patio')for(let s of [-1,1])
  tube(g,c,[[s*r,h*.8,-.053],[s*r,h+.055,-.045],[s*r,h+.064,.04],[s*r,h*.8,.06]],.009)
 if(line==='balde'){
  const y=h+.15
  for(const s of [-1,1]){
   tube(g,hierro,[[s*(r-.008),h-.05,0],[s*(r+.007),h+.047,0],[s*.133,y-.024,0],[s*.088,y,0],[s*.051,y,0]],.005,22)
   cyl(g,cobre,s*(r-.004),h-.05,0,.013,.019).rotation.z=pi/2
   cyl(g,hierro,s*.056,y,0,.020,.008).rotation.z=pi/2
  }
  empunadura(g,0,y,.108)
  for(const [altura,radio] of [[.014,b+.001],[h*.77,r*.96],[h*.966,r]])ring(g,green,0,altura,0,radio,.004,42)
  ring(g,laton,0,h,0,r*.957,.003,42)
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
  box(g,metal(0x899994),0,.026,0,.258,.013,.365,.006)
  ball(g,ivory,0,.033,0,.017,.002,.011)
 }else if(type==='registro'){
  o.registro=objetoDetallado(type)
  g.add(o.registro.raiz)
 }else if(type==='regadera'){
  regadera(g)
 }else if(type==='martillo'){
  o.mango=martillo(g)
 }else if(type==='pala'){
  trasplantador(g)
 }else if(type==='aspersor'){
  const pieza=objetoDetallado(type)
  g.add(pieza.raiz)
  o.trigger=pieza.gatillo;o.cabeza=pieza.cabeza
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
  // Los modelos del estudio ya se agrupan por pieza móvil.
  if(!o.registro&&!o.trigger)batch(node)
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
 let t=sign(wear,.735,.794,.267,.218,.081,.26,writing('reservada','#563f36'));t.rotation.order='YXZ';t.rotation.x=-pi/2
 return all
}
