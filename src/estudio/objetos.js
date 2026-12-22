import {jiffy} from '../huerto/jiffy.js'
import {liquido} from '../agua/volumen.js'
import {modelo as objetoDetallado} from './objetos/modelos.js'
import {sacoFlexible} from '../sacos.js'
function restaurar(g,o,f){
 let [w,h,d]=o.medidas,s=o.sku
 if(s==='cartel.horario'){
  caja(g,verde,0,h/2,0,w,h,d,.007)
  imprimir(g,o,w*.91,h*.9,d*.51,h/2,false,'Abierto')
  imprimir(g,o,w*.91,h*.9,-d*.51,h/2,true,'Cerrado')
 }else if(s==='rescate.macetero'){
  recipiente(g,porSku.get('macetero.greda.1000ml'),f)
  for(let j=0;j<7;j++)bola(g,papel,cos(j)*.062,.053+j*.008,sin(j)*.062,.008,.004,.008)
 }else if(s==='rescate.planta')planta(g,fichas[4],{...f,pose:5})
 else if(s==='limpieza.monton'){
  for(let j=0;j<49;j++)bola(g,[0x63462c,0xb37438,0xa18a49][j%3],(azar(j,6)-.5)*.24,.015+azar(j,3)*.019,(azar(j,12)-.5)*.17,.039,.007,.014).rotation.y=j
 }else if(s==='pintura.brocha'){
  cil(g,madera,0,h*.56,0,.013,h*.88)
  caja(g,verde,0,.086,0,w,.047,d,.006)
  for(let i=0;i<38;i++)caja(g,i%2?0xb39356:0xd1ba7c,w*(i/38-.49),.034,0,w*.025,.071,d*.83)
 }else if(s==='limpieza.plumilla'||s==='pintura.rodillo'||s==='limpieza.escoba'){
  const {raiz}=objetoDetallado(s.split('.')[1],{color:f.variante?.color})
  const limites=new T.Box3().setFromObject(raiz,true)
  raiz.scale.setScalar(h/(limites.max.y-limites.min.y))
  raiz.position.y=-limites.min.y*raiz.scale.y
  g.add(raiz)
 }else if(s==='limpieza.recogedor'||s==='pintura.bandeja'||s==='limpieza.residuos'){
  cubeta(g,azul,w,s.endsWith('recogedor')?.047:h,d)
  if(s.endsWith('recogedor'))arco(g,verde,[[0,.035,-.09],[0,.119,-.14],[0,.19,-.156]],.014)
 }else if(s==='limpieza.pano'){
  for(let j=0;j<4;j++)caja(g,0xa7c8ba,0,j*.006,0,w,.006,d,.003).rotation.y=.021*j
 }else if(s==='limpieza.liquido')envase(g,o,f)
 else if(o.color){
  cil(g,f.variante?.color??o.color,0,h*.5,0,w*.5,h)
  for(let altura of [0,h])aro(g,hierro,0,altura,0,w*.5,.005)
  imprimir(g,o,w*.76,h*.48,w*.5+.001,h*.5)
 }else if(s==='decoracion.estatuilla'){
  bola(g,papel,0,.06,0,.085,.054,.048)
  bola(g,papel,.048,.111,0,.043)
  cil(g,laton,.098,.106,0,.001,.049,.015).rotation.z=-PI/2
  for(let a of [-1,1]){bola(g,hierro,.064,.115,a*.037,.006);bola(g,0xc18867,-.022,.058,a*.032,.067,.032,.019)}
 }else if(s==='patrocinio.furgon'){
  caja(g,papel,0,1,0,3.8,1.3,1.75,.15)
  caja(g,verde,0,1.61,0,3.41,.82,1.71,.109)
  for(let i of [-1,1])for(let a of [-1,1])cil(g,hierro,i*1.074,.38,a*.82,.36,.21).rotation.x=PI/2
  imprimir(g,o,1.99,1.07,.878,1.31)
 }else{
  caja(g,madera,0,h*.5,0,w,h,d,.001)
  imprimir(g,o,w*.938,h*.935,d*.5+.0002,h*.5)
 }
}
function cosecha(g,o,f){
 const s=o.sku,m=new Malla(f.lod)
 const b={m,r:k=>azar(47,k),f,cortes:new Set(),datos:new Map(),sintomas:[],hipoxia:0}
 if(s==='cosecha.tomate'){
  cubeta(g,madera,.179,.036,.129,.004)
  for(let i=0;i<12;i++){
   const p=v((i%4-1.5)*.042,.031,(Math.floor(i/4)-1)*.04)
   m.huevo(p,.019,.021,.019,i%3?0xcc3721:0xf0581d,15)
   p.y+=.021;for(let j=0;j<5;j++)hoja(b,i+'-'+j,p,j*tau/5,.009,.002,.14,0x437126,'caliz')
  }
 }else if(s==='cosecha.papa'){
  cubeta(g,madera,.27,.057,.19)
  for(let i=0;i<6;i++)tuberculo(m,v((i%3-1)*.086,.051,(i>2?1:-1)*.041),.032,i,false,.34)
 }else if(s==='propagacion.hijuelo'){
  for(let j=0;j<15;j++)hoja(b,'h'+j,v(0,.008,0),j*2.4,.027,.007,j*.073,0x87b4a5,'crasa')
 }else{
  for(let i=0;i<9;i++)hoja(b,'h'+i,v(-.12,.026,0),(i-4)*.099,.24,.064,.24,0x6c9b32,'lechuga')
  aro(g,laton,-.064,.067,0,.063,.005).rotation.y=PI/2
 }
 m.montar(g)
}
function expansion(g,o){
 let [w,h,d]=o.medidas
 let mat=new T.MeshStandardMaterial({transparent:true,opacity:o.sku.endsWith('alta')?.21:o.sku.endsWith('sombra')?.84:.46,color:o.sku.endsWith('recuperado')?0xa1a99c:0x61b0ad,roughness:.34})
 for(let i=0;i<=Math.round(w/2.4);i++){
  let x=i*2.4-w/2
  for(let a of [-1,1]){
   if(h>1)caja(g,verde,x,1.45,a*d/2,.078,2.9,.078)
   caja(g,verde,x,h>1?3.55:.06,h>1?a*d*.25:0,.08,.081,h>1?4.99:d).rotation.x=h>1?a*.264:0
   if(h<=1)break
  }
 }
 if(h>1)for(let a of [-1,1]){
  caja(g,mat.clone(),0,3.55,a*d*.25,w,.03,4.96).rotation.x=a*.264
  caja(g,mat,0,1.45,a*d/2,w,2.9,.03)
  caja(g,verde,0,2.89,a*d/2,w,.1,.1)
  caja(g,verde,0,4.2,0,w,.1,.1)
 }else caja(g,mat,0,.052,0,w,.03,d)
}
const kits={'kit.limpieza':['limpieza.escoba','limpieza.pano','limpieza.plumilla','aspersor.limpieza','limpieza.recogedor'],'kit.pintura':['pintura.cal.mate','pintura.botella.mate'],'kit.rodillo':['pintura.rodillo','pintura.bandeja','pintura.brocha']}
export async function objeto(g,o,f){
 let s=o.sku,[w,h,d]=o.medidas
 if(s==='aspersor.limpieza'||s==='aspersor.tratamiento'){
  await reutilizar(g,'spray')
  liquido(g,'spray',f.llenado01??.74,s.endsWith('limpieza')?0x7cc5df:0xe9b766)
  imprimir(g,o,.076,.054,-.056,.032,true)
  return
 }
 if(o.t1){
  await reutilizar(g,o.t1)
  if(['regadera','spray','balde'].includes(o.t1))liquido(g,o.t1,f.llenado01??(o.t1==='spray'?.73:0))
  return
 }
 if(kits[s]){
  let lista=kits[s]
  for(let [i,key] of lista.entries())await objeto(grupo(g,(i-(lista.length-1)/2)*.307,0,0,key),porSku.get(key),f)
  return
 }
 switch(o.familia){
 case 'Maceteros':recipiente(g,o,f);break
 case 'Sobres':sobre(g,o,f);break
 case 'Semillero':semillero(g,o,f);break
 case 'Sustratos':case 'Cuidados':
  if(s.startsWith('medio.')){cil(g,0x654633,0,.019,0,.064,.038,.052);tierra(g,.064,.041,f)}
  else envase(g,o,f)
  break
 case 'Regalo':
  if(s==='cata.caja'||s==='paquete.bodega')cajaCata(g,o,f)
  else if(s==='cata.papel')for(let i=0;i<12;i++)caja(g,papel,0,.052,0,.145,.003,.126).rotation.set(i*.19,i*.61,.49)
  else if(s==='cata.cortador'){
   caja(g,arcilla,0,.018,0,.093,.032,.016,.006);caja(g,hierro,.049,.015,0,.052,.016,.003)
  }else{
   const impreso=!s.includes('solapa')&&s!=='cata.cinta'
   caja(g,impreso?verde:madera,0,h*.5,0,w,h,d,impreso?.002:0)
   if(impreso)imprimir(g,o,w*.94,h*.94,d*.5+.00012,h*.5)
   if(s.startsWith('libro')){caja(g,papel,.002,h/2,0,w,.976*h,d*.73);cil(g,arcilla,-w/2,h*.5,0,d*.55,h)}
  }
  break
 case 'Herramientas':
  if(s==='herramienta.lupa'){
   aro(g,laton,.049,.011,0,.035,.004)
   cil(g,new T.MeshStandardMaterial({color:0x9fccce,transparent:true,opacity:.43}),.049,.011,0,.034,.004)
   cil(g,verde,-.038,.011,0,.011,.109).rotation.z=PI/2
   for(const x of [-.088,.005])cil(g,laton,x,.011,0,.011,.006).rotation.z=PI/2
   for(let j=0;j<6;j++)aro(g,hierro,-.071+j*.011,.011,0,.01,.001).rotation.z=PI/2
   aro(g,hierro,.049,.011,0,.032,.0015)
   arco(g,papel,[[.027,.014,-.008],[.033,.014,-.017],[.044,.014,-.023]],.0013,9)
  }else if(s==='regadera.fina.1000ml'){
   if(f.llenado01)liquido(g,'fina',f.llenado01)
   torno(g,verde,[[0,0],[.057,0],[.062,.13],[.051,.148],[.044,.148],[.058,.13],[.054,.006],[0,.006]])
   arco(g,laton,[[.048,.031,0],[.118,.105,0],[.173,.157,0],[.195,.162,0]],.007)
   arco(g,verde,[[-.043,.042,0],[-.104,.091,0],[-.084,.198,0],[.042,.145,0]],.009)
   for(const [y,r] of [[.011,.057],[.119,.062],[.147,.048]])aro(g,laton,0,y,0,r,.002)
   cil(g,laton,.192,.162,0,.009,.011).rotation.z=PI/2
   cil(g,hierro,.198,.162,0,.006,.001).rotation.z=PI/2
   cil(g,laton,0,.067,.061,.023,.004).rotation.x=PI/2
   cil(g,verde,0,.067,.064,.02,.003).rotation.x=PI/2
   for(const a of [-1,1])bola(g,papel,.006*a,.067+.004*a,.066,.005,.011,.001).rotation.z=-a*.61
  }else if(s==='mejora.riego'){
   caja(g,verde,0,.074,0,.23,.148,.17,.018)
   for(let i=0;i<5;i++)aro(g,azul,0,.041+i*.016,0,.152,.0075)
   for(let i of [-1,1])cil(g,laton,i*.064,.18,0,.024,.084)
   imprimir(g,o,.155,.084,.086,.079)
  }else if(s==='regadera.roseta'){
   cil(g,laton,0,.02,0,.045,.04,.023)
   aro(g,laton,0,.04,0,.043,.002)
   for(let j=0;j<42;j++){
    const r=.0059*Math.sqrt(j)
    cil(g,hierro,r*cos(j*2.4),.041,r*sin(j*2.4),.002,.002,.002,8)
   }
  }else if(s==='herramienta.huincha'){
   caja(g,laton,0,.046,0,w,h,d,.016);cil(g,hierro,0,.048,d/2,.032,.007).rotation.x=PI/2
   caja(g,papel,.12,.005,0,.17,.003,.016)
   for(let j=0;j<30;j++)caja(g,hierro,.057+j*.005,.0067,-.004,.0007,.0005,j%5?.004:.008)
   caja(g,hierro,.204,.006,0,.003,.012,.018)
   caja(g,laton,.029,.085,0,.018,.017,.026,.004)
   cil(g,laton,0,.048,d/2+.005,.022,.004).rotation.x=PI/2
  }else if(s==='herramienta.tijera'){
   for(let a of [-1,1]){
    const p=grupo(g,0,.099,a*.0024);p.rotation.z=a*.18
    caja(p,hierro,0,-.009,0,.014,.071,.004,.0015)
    const hoja=cil(p,a===1?0xafc0c5:0x859595,0,.056,0,.001,.111,.009,10)
    hoja.scale.z=.23
    const asa=aro(p,arcilla,0,-.062,0,.016,.0065)
    asa.rotation.x=0;asa.scale.y=1.59
    const goma=aro(p,verde,0,-.062,0,.011,.002)
    goma.rotation.x=0;goma.scale.y=1.75
    cil(g,laton,0,.099,a*.006,.008,.005,.008,12).rotation.x=PI/2
    caja(g,hierro,0,.099,a*.009,.01,.002,.001)
   }
  }else if(s==='cubeta.mezcla')cubeta(g,azul,w,h,d)
  else envase(g,o,f)
  break
 case 'Muebles':
  if(s==='balanza'){caja(g,verde,0,.053,0,w,.106,d,.021);cil(g,0xb6bbae,0,.136,0,.139,.024);imprimir(g,o,.13,.052,d*.51,.054,false,'0.000 kg')}
  else{
   caja(g,s.includes('aislamiento')?verde:0xadb6b1,0,h-.027,0,w,.054,d,.008)
   for(let x of [-1,1])for(let z of [-1,1])cil(g,hierro,x*w*.44,h/2,z*d*.43,.024,h)
   if(s.includes('aislamiento'))cubeta(grupo(g,0,h),laton,w,.068,d)
  }break
 case 'Cosecha':cosecha(g,o,f);break
 case 'Obra':obra(g,o,f);break
 case 'Luz':lampara(g,o,f);break
 case 'Restauración':restaurar(g,o,f);break
 case 'Expansión':expansion(g,o);break
 default:throw Error('Sin modelo '+s)
 }
 soldar(g)
}
import * as T from 'three'
import {grupo,caja,bola,arco,aro,cil,torno,tierra,recipiente,soldar,verde,papel,madera,laton,arcilla,azul,hierro} from './taller.js'
import {fondoCerrado} from '../fondos.js'
import {imprimir,sobre} from './imprenta.js'
import {v,PI,tau,sin,cos,azar,curva,Malla} from './malla.js'
import {porSku} from './manifiesto.js'
import {tuberculo} from './especies.js'
import {hoja} from './hojas.js'
import {fichas} from './fichas.js'
import {planta} from './botanica.js'

let banco
async function reutilizar(g,id){
 if(!banco)banco=import('../objects.js').then(({objects})=>{
  const all=objects(new T.Scene())
  for(let o of all.values())o.node.removeFromParent()
  return all
 })
 let p=(await banco).get(id).node.clone()
 p.position.set(0,0,0);p.rotation.set(0,0,0)
 p.traverse(a=>{
  if(a.isMesh){
   a.geometry=a.geometry.clone();a.material=a.material.clone()
   if(a.material.map)a.material.map.userData.compartido=true
  }
 })
 for(let a of [...p.children])if(a.name==='contact')a.removeFromParent()
 g.add(p)
}
function cubeta(g,c,w,h,d,t=.006){
 caja(g,c,0,t/2,0,w,t,d)
 for(let a of [-1,1]){
  caja(g,c,a*(w-t)*.5,h/2,0,t,h,d)
  caja(g,c,0,h/2,a*(d-t)*.5,w-2*t,h,t)
 }
}
function envase(g,o,f){
 const [w,h,d]=o.medidas,s=o.sku,agua=s.startsWith('aspersor')
 let nivel=f.llenado01??1,ab=f.abertura??+(f.variante?.estadoEnvase==='abierto')
 let c=({acaricida:0xa74f3d,insecticida:0x406b5a,fungicida:0x7e547a,herbicida:0xa9883a,mineral:0xb57846,almacigo:0xc29255,base:0x4e7950,potasio:arcilla,crecimiento:verde,floracion:laton})[o.tipo]??(s.endsWith('tratamiento')?0xe6ae52:azul)
 if(s.startsWith('sustrato')||s.startsWith('abono')){
  const abono=s.startsWith('abono.')
  sacoFlexible(g,{ancho:w,alto:h,fondo:d,nivel,abertura:ab,lod:f.lod,
   marca:abono?'Casa&Jardín':'Miga de Monte',
   detalle:abono?'Fertilizante':o.tipo==='muestra'?'Selección':'Mezcla para cultivo',
   titulo:o.tipo==='muestra'?'Sustrato':o.nombre.split(' · ')[0],
   cantidad:o.tipo==='almacigo'?'Uso ilimitado':abono?(s.endsWith('1000g')?'1 kg':'Hierro'):o.ml/1000+' L',
   tono:'#'+c.toString(16).padStart(6,'0')})
 }else{
  let r=d*.5
  torno(g,c,[[0,0],[r*.87,0],[r*.98,.006],[r,.012],[r,h*.515],[r*.96,h*.556],[r*.86,h*.595],
   [r*.55,h*.656],[r*.47,h*.69],[r*.47,h*.85],[0,h*.85]])
  aro(g,laton,0,.012,0,r*.98,.0018)
  aro(g,papel,0,h*.514,0,r*.991,.0015)
  aro(g,laton,0,h*.718,0,r*.473,.0015)
  cil(g,hierro,0,h*.807,0,r*.56,h*.118)
  if(agua){
   caja(g,verde,0,h*.915,0,w,h*.164,d*.47,.011)
   caja(g,c,w*.2,h*.74,0,.012,.069,.02).rotation.z=.29
   cil(g,laton,w*.49,h*.92,0,.018,.026).rotation.z=PI/2
   if(s.endsWith('tratamiento'))arco(g,hierro,[[-r,.068,0],[-r*1.56,.103,0],[-r,.184,0]],.009)
  }else{
   const y=h*.91+ab*.047
   cil(g,papel,0,y,0,r*.637,h*.17)
   for(let j=0;j<18;j++)cil(g,papel,r*.633*sin(tau*j/18),y,r*.633*cos(tau*j/18),.0015,h*.151,.0015,6)
   cil(g,c,0,y+h*.086,0,r*.51,.001)
   aro(g,laton,0,y-h*.066,0,r*.64,.0014)
  }
  imprimir(g,o,w*.69,h*.32,r+.001,h*.33)
 }
}
function cajaCata(g,o,f){
 const [w,h,d]=o.medidas,t=.005,c=0xbe8954,ab=f.abertura??0
 cubeta(g,c,w,h,d,t)
 for(let a of [-1,1])for(let lado of [true,false]){
  const p=grupo(g,lado?a*w/2:0,h+(lado?0:t),lado?0:a*d/2,'Solapa '+(lado?'interior':'exterior')+a)
  const u=curva(ab,(lado?.36:0)+(a>0?.11:0),(lado?.88:.54)+(a>0?.11:0))
  p.rotation[lado?'z':'x']=a*(lado?-1:1)*(2.23*u+sin(u*PI*3)*.11)
  caja(p,lado?0xae794e:c,lado?-a*w*.25:0,0,lado?0:-a*d*.25,lado?w*.494:w,t,lado?d:d*.49)
  if(!lado&&!ab&&!f.cortada)caja(p,0xd3a86a,0,.0031,-a*d*.463,w,.001,.032)
 }
 imprimir(g,o,w*.47,h*.48,d*.5+.0002,h*.51,false,o.sku==='cata.caja'?'Para ti  ·  Cata':'Casa&Jardín')
}
function semillero(g,o,f){
 let s=o.sku
 if(s==='tuberculo.papa'){
  cubeta(g,madera,.2,.032,.15)
  let m=new Malla()
  for(let i=0;i<4;i++)tuberculo(m,v(i%2?.045:-.045,.032,i<2?-.036:.036),.029,i,true)
  m.montar(g);return
 }
 if(s==='tuberculo.siembra'){
  let m=new Malla();tuberculo(m,v(0,.026,0),.03,13,true);m.montar(g);return
 }
 if(s.startsWith('pellet')){
  let n=s.includes('12u')?12:1,h=.008+.035*(f.humedad01??0)
  for(let j=0;j<n;j++){
   let p=n===1?g:grupo(g,(j%4-1.5)*.045,0,(Math.floor(j/4)-1)*.045)
   jiffy(p,h,f.humedad01??0,j)
  }
 }else if(s==='cepellon.50ml'){
  cil(g,0x624330,0,.0225,0,.0235,.045,.017)
  for(let i=0;i<32;i++)arco(g,0xcda777,Array.from({length:9},(_,j)=>{
   const a=i*2.4+.18*sin(j+i),r=.0239-j*.0008
   return [r*cos(a),.045-.0056*j,r*sin(a)]
  }),.00047)
  tierra(g,.023,.046,f)
 }else if(s==='tutor.tomate'){
  cil(g,madera,0,.27,0,.005,.54);aro(g,verde,0,.38,0,.023,.002)
 }else if(s==='etiqueta.planta'){
  caja(g,madera,0,.052,0,.01,.104,.003);caja(g,papel,0,.098,0,.048,.03,.004)
  imprimir(g,o,.046,.026,.0022,.098)
 }else if(s==='bandeja.apoyo')cubeta(g,verde,...o.medidas)
 else{
  let n=s==='bandeja.12'?12:1
  if(n===12)cubeta(g,hierro,.363,.036,.274,.003)
  for(let i=0;i<n;i++){
   const y=n===1?0:i===5&&f.separar?.071:.003
   let p=grupo(g,n===1?0:(i%4-1.5)*.089,y,n===1?0:(Math.floor(i/4)-1)*.089,'Celda '+i)
   torno(p,0x303634,fondoCerrado([[.038,0],[.061,.086],[.062,.091]],[[.056,.091],[.034,.005]]),4).rotation.y=PI/4
   if(f.lleno)caja(p,0x694831,0,.078,0,.073,.01,.073)
  }
 }
}
function obra(g,o,f){
 const [w,h,d]=o.medidas,s=o.sku
 if(o.w||s==='obra.collar'){
  if(o.w)caja(g,0x684937,0,.013,0,w,.026,d)
  const niveles=s==='obra.collar'||f.paso===1?1:f.paso===0?0:2
  for(let i=0;i<niveles;i++)for(let a of [-1,1]){
   caja(g,madera,0,.077+.15*i,a*(d/2-.017),w,.146,.034,.003)
   caja(g,0xac714c,a*(w/2-.017),.077+.15*i,0,.034,.146,d-.068,.003)
   for(let l of [-1,1]){
    caja(g,hierro,l*(w/2-.049),.077+.15*i,a*(d/2-.046),.045,.144,.047)
    for(let k of [-1,1])bola(g,laton,l*(w/2-.049),.077+.15*i+k*.039,a*d/2,.006)
   }
  }
  if(f.lleno)caja(g,0x624330,0,.14,0,w-.07,.224,d-.07)
 }else if(['obra.malla','obra.drenaje'].includes(s)){
  for(let i=0;i<19;i++){
   caja(g,hierro,0,h*.45,(i-9)*.021,w,h*.4,.006)
   caja(g,verde,(i-9)*.021,h*.61,0,.006,h*.4,d)
  }
 }else if(s==='obra.clavo'){
  cil(g,hierro,0,.037,0,.002,.074,.001);cil(g,hierro,0,.074,0,.006,.003)
 }else if(s==='obra.esquina'||s==='obra.union'){
  caja(g,hierro,0,h/2,0,w,h,.01);caja(g,hierro,-w*.45,h/2,d*.24,.01,h,d)
  for(let x of [-1,1])bola(g,laton,x*w*.32,h*.5,.004,.008)
 }else if(s==='obra.inserto'||s==='kit.separadores'){
  cubeta(g,hierro,.38,.25,.38)
  if(s==='kit.separadores'){cubeta(grupo(g,.4),hierro,.38,.25,.38);for(let x of [-.2,.2])caja(g,verde,x,.146,0,.016,.292,.8)}
 }else{
  caja(g,s.includes('piso')?0x897968:s.includes('tabique')?verde:madera,0,h*.5,0,w,h,d,.002)
  if(s.includes('clavos')||s.includes('plano'))imprimir(g,o,w*.94,h*.94,d*.5+.0002,h*.5)
  if(s.includes('tablon')||s.includes('poste'))for(let i=0;i<6;i++)arco(g,0xa87447,[[-w*.5,h*i/7,d*.5],[0,h*(i+.16)/7,d*.5],[w*.5,h*i/7,d*.5]],.00078)
 }
}
function lampara(g,o,f){
 const s=o.sku,[w,h,d]=o.medidas
 let luz=new T.MeshStandardMaterial({color:papel,emissive:s==='luz.hps'?0xffae3a:0xffefc4,emissiveIntensity:f.intensidad??.4})
 if(s==='luz.anclaje'){cil(g,hierro,0,.335,0,.004,.67);cil(g,laton,0,.656,0,.036,.028);return}
 if(s==='luz.br30'){
  bola(g,luz,0,.04,0,.053,.041,.053)
  cil(g,papel,0,.086,0,.023,.067,.05)
  for(let i=0;i<6;i++)aro(g,hierro,0,.12+i*.005,0,.017,.003)
  return
 }
 if(s==='luz.pinza'){
  caja(g,hierro,-.13,.015,0,.08,.03,.09,.006)
  for(let i=-1;i<=1;i++){
   const z=i*.075
   arco(g,hierro,[[-.13,.02,0],[-.18,.24,z],[-.12,.419,z]],.008)
   caja(g,hierro,.018,.419,z,.288,.028,.039,.005)
   caja(g,luz,.018,.402,z,.276,.008,.033)
  }
  return
 }
 caja(g,hierro,0,h-.022,0,w,.044,d,.011)
 for(let x of [-1,1])arco(g,hierro,[[x*w*.4,h,-d*.36],[x*w*.3,h+.146,0],[x*w*.4,h,d*.36]],.004)
 if(s==='luz.regleta'||s==='luz.panel'){
  caja(g,0x202829,0,h-.029,0,w,.066,d,.007)
  caja(g,0x11211d,0,h-.028,d*.5,.19,.048,.008)
  for(let i=0;i<8;i++)caja(g,0x95df82,(i-3.5)*.018,h-.028,d*.5+.006,.007,.019,.004)

  for(let i=0;i<12;i++)for(let j=0;j<4;j++)cil(g,luz,(i-5.5)*.055,h-.065,(j-1.5)*.06,.014,.015)
  for(let i=0;i<18;i++)caja(g,0x78847e,(i-8.5)*.036,h,0,.012,.054,d*.89)
 }else{
  for(let a of [-1,1])caja(g,0xa59f8d,0,h*.5,a*d*.52,w,h*.84,.01).rotation.x=-a*.38
  cil(g,luz,0,.077,0,.035,w*.74).rotation.z=PI/2
  if(s==='luz.hps')caja(g,verde,w*.345,h+.053,0,w*.25,.106,d*.62,.016)
 }
}
