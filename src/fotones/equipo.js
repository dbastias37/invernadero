import {rotular} from '../idioma/impresion.js'
import {fuenteRotulo} from '../rotulos.js'
import {T,group,box,cyl,ball,wood,sign,writing,green,pine,copper,iron,ivory,batch,texture} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power} from '../grip.js'
import {ficha} from '../logistica/catalogo.js'
import {aparato} from './modelos.js'
export const nombres={fotometro:'Fotómetro',hps:'Reflector MH/HPS',regleta:'Panel digital',panel:'LED adaptativo',pinza:'Luz de pinza'}
export const precio=tipo=>ficha('foco.'+tipo).precioCLP
export const pesos=n=>'$'+n.toLocaleString('es-CL')
const oro=0xe2ad52,teal=0x0c7164,gris=0x445a56
function letrero(g,s,x,y,z,w,h,tinta='#fff0bf'){
 return sign(g,x,y,z,w,h,0,writing(s,tinta))
}
function medidor(g){
 box(g,oro,0,0,0,.164,.21,.044,.017)
 box(g,iron,0,.018,.022,.155,.155,.01,.01)
 box(g,gris,0,-.066,.022,.117,.016,.012,.004)
 cyl(g,iron,0,.111,-.007,.033,.022)
 ball(g,ivory,0,.124,-.007,.031,.024,.031)
 for(const x of [-.038,0,.038])cyl(g,x?teal:oro,x,-.078,.028,.011,.01).rotation.x=Math.PI/2
}
export function muestra(t){
 const g=new T.Group()
 if(t==='fotometro'){medidor(g);return batch(g)}
 aparato(g,t,false)
 return g
}
export function taller(padre){
 const g=group(padre),equipos=[]
 g.name='Maletín de iluminación'
 const fijo=group(g),tapa=wood(0xc9a66d)
 for(const x of [-.71,.71])for(const z of [-.236,.236]){
  box(fijo,teal,x,.42,z,.051,.82,.051,.007)
  box(fijo,iron,x,.036,z,.073,.065,.073,.009)
 }
 box(fijo,tapa,0,.247,0,1.5,.042,.518,.009)
 box(fijo,tapa,0,.84,0,1.64,.064,.62,.014)
 box(fijo,green,0,.71,.231,1.455,.194,.05,.009)
 for(const s of [-1,1]){
  box(fijo,pine,s*.35,.706,.271,.653,.154,.046,.01)
  box(fijo,copper,s*.35,.706,.31,.105,.023,.042,.009)
 }
 // Dos bandejas acolchadas y un asa, con bisagras de latón.
 box(fijo,gris,0,.933,.096,1.566,.126,.388,.016)
 box(fijo,0x293934,0,.999,.096,1.506,.018,.337,.009)
 box(fijo,gris,0,1.151,-.184,1.566,.456,.079,.016).rotation.x=-.26
 box(fijo,0x293934,0,1.168,-.15,1.501,.389,.029,.008).rotation.x=-.26
 for(const x of [-.586,.586]){
  box(fijo,copper,x,.935,.295,.074,.066,.021,.009)
  box(fijo,copper,x,.976,-.11,.086,.041,.072,.009)
 }
 for(const x of [-.099,.099])box(fijo,iron,x,.945,.325,.022,.031,.07,.005)
 box(fijo,copper,0,.945,.357,.214,.032,.028,.005)
 batch(fijo)
 for(const [i,t] of Object.keys(nombres).entries()){
  const superior=i>2
  const x=superior?(i===3?-.32:.365):(i-1)*.492,y=superior?1.186:1.085,z=superior?-.082:.117
  const placa=group(g,x,y,z)
  placa.userData.equipo=t
  placa.name='Estuche · '+nombres[t]
  const p=muestra(t);placa.add(p)
  p.rotation.x=t==='fotometro'?-.96:superior?-2.59:-2.2
  if(t==='fotometro')p.position.y=.009
  else {
   p.scale.setScalar(t==='pinza'?.54:superior?.78:.62)
   p.rotation.x=t==='pinza'?-.65:superior?-1.78:-.77
   if(superior)p.position.z=.06
   if(t==='pinza')p.position.y=.033
  }
  const yRotulo=superior?-.111:-.081
  box(placa,ivory,0,yRotulo,.117,.388,.06,.017,.005)
  letrero(placa,nombres[t],0,yRotulo,.127,.325,.052,'#143e37')
  equipos.push(placa)
 }
 return {g,equipos}
}
export function enMano(tipo){
 const g=new T.Group(),obj=group(g,0,.146,0)
 g.position.set(.221,-.263,-.478)
 g.rotation.set(-.1,-.19,.04)
 const mano=mano20({detalle:2})
 g.add(mano.root);mano.update(power(1.72))
 cyl(g,gris,0,.018,0,.018,.217)
 let pintar=null
 if(tipo==='fotometro'){
  medidor(obj)
  const fondo=texture(432,422,()=>{})
  const pantalla=new T.Mesh(new T.PlaneGeometry(.146,.143),new T.MeshBasicMaterial({map:fondo}))
  pantalla.position.set(0,.018,.029);obj.add(pantalla)
  const b=fondo.image.getContext('2d')
  let ultima=''
  pintar=(filas=[])=>{
   const firma=filas.join('|')
   if(ultima===firma)return
   ultima=firma
   b.fillStyle='#d8efd4';b.fillRect(0,0,432,422)
   b.fillStyle='#123d37';b.textAlign='center'
   filas.forEach((l,i)=>{
    b.font=fuenteRotulo(i===1?73:43)
    b.fillText(rotular(l),216,[52,140,201,267,332,399][i],411)
   })
   fondo.needsUpdate=true
  }
 }else{
  box(obj,iron,0,-.017,0,.061,.115,.054,.011)
  const pieza=muestra(tipo);obj.add(pieza);pieza.position.y=.031
  pieza.scale.setScalar(.68);pieza.rotation.set(-1.17,-.455,.08)
 }
 g.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 return {g,pintar}
}
export function luminaria(padre,tipo){
 const equipo=aparato(padre,tipo)
 equipo.g.name=nombres[tipo]
 return equipo
}
export function balizas(padre){
 const g=group(padre)
 const material=new T.MeshBasicMaterial({color:0xffd578,transparent:true,opacity:.93,side:T.DoubleSide,depthTest:false,depthWrite:false})
 const marcas=[0,1].map(()=>{
  const m=new T.Mesh(new T.RingGeometry(.857,1,36),material)
  g.add(m);m.rotation.x=-Math.PI/2;m.renderOrder=1000
  return m
 })
 return {g,mostrar(grupo){
   g.visible=true
   marcas.forEach((o,i)=>{
    const s=grupo[i];o.visible=!!s
    if(s){o.position.copy(s.pt);o.position.y+=.024;o.scale.setScalar(s.r)}
   })
 }}
}
