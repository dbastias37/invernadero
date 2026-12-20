import {T,group,box,cyl,ball,ring,wood,sign,writing,green,pine,copper,iron,ivory,batch,texture,standard} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power} from '../grip.js'
import {ficha} from '../logistica/catalogo.js'
export const nombres={fotometro:'Fotómetro',regleta:'Regleta LED',panel:'Panel LED',hps:'Banco HPS'}
export const precio=tipo=>ficha('foco.'+tipo).precioCLP
export const pesos=n=>'$'+n.toLocaleString('es-CL')
const oro=0xe2ad52,teal=0x0c7164,gris=0x445a56
function letrero(g,s,x,y,z,w,h,tinta='#fff0bf'){
 return sign(g,x,y,z,w,h,0,writing(s,tinta,'bold Arial'))
}
function medidor(g){
 box(g,oro,0,0,0,.164,.21,.044,.017)
 box(g,iron,0,.018,.022,.155,.155,.01,.01)
 box(g,gris,0,-.066,.022,.117,.016,.012,.004)
 cyl(g,iron,0,.111,-.007,.033,.022)
 ball(g,ivory,0,.124,-.007,.031,.024,.031)
 for(const x of [-.038,0,.038])cyl(g,x?teal:oro,x,-.078,.028,.011,.01).rotation.x=Math.PI/2
}
// Un mismo difusor sirve de muestra en el taller y de lámpara suspendida.
function carcasa(g,tipo,difusor){
 const hps=tipo==='hps',redonda=tipo==='regleta'
 box(g,redonda?gris:hps?copper:pine,0,0,0,.514,.067,.163,.018)
 for(const d of [-1,1]){
  box(g,iron,d*.242,0,0,.024,.085,.182,.009)
  box(g,oro,d*.182,0,0,.017,.072,.168,.006)
  if(redonda){
   cyl(g,iron,d*.122,-.046,0,.043,.039)
   cyl(g,ivory,d*.122,-.079,0,.081,.04,.041)
   cyl(g,difusor,d*.122,-.105,0,.079,.018,.071)
  }
 }
 if(!redonda){
  box(g,ivory,0,-.037,0,.474,.017,.151,.007)
  box(g,difusor,0,-.046,0,.443,.011,.127,.004)
  for(let k=-5;k<=5;k++)box(g,gris,k*.035,.042,0,.016,.023,.135,.003)
 }
 for(const s of [-1,1]){
  box(g,gris,0,0,s*.083,.174,.045,.006)
  for(let i=-1;i<=1;i++)ball(g,[0xeec270,0x91d2b6,0xd0dbdc][i+1],i*.042,0,s*.087,.012)
 }
}
export function taller(padre){
 const g=group(padre,16.3,0,.14),equipos=[]
 g.name='Solar · Luces de cultivo'
 const fijo=group(g)
 for(const d of [-1,1])box(fijo,iron,d*1.07,1.49,0,.084,2.97,.103,.006)
 box(fijo,wood(0x986442),0,1.49,.042,2.36,1.20,.083,.022)
 box(fijo,green,0,1.49,.093,2.31,1.145,.031,.012)
 box(fijo,oro,0,1.792,.112,2.24,.013,.012)
 letrero(fijo,'LUCES DE CULTIVO',0,1.935,.115,1.83,.195)
 letrero(fijo,'PRUEBA LA LUZ   /   ARRASTRA SOBRE EL CULTIVO PARA INSTALAR',0,1.002,.115,2.13,.085)
 const ext=Object.keys(nombres)
 ext.forEach((t,i)=>{
  const x=-.84+.56*i
  const placa=group(g,x,1.414,.147)
  placa.userData.equipo=t
  box(placa,teal,0,0,-.018,.535,.659,.033,.016)
  box(placa,ivory,0,-.221,.01,.517,.178,.017,.009)
  const p=group(placa,0,.077,.1)
  if(t==='fotometro'){medidor(p);p.scale.setScalar(1.27)}
  else{carcasa(p,t,new T.MeshBasicMaterial({color:t==='hps'?0xffd483:0xf9f2da}));p.rotation.x=-.95;p.scale.setScalar(.9)}
  letrero(placa,nombres[t],0,-.183,.029,.482,.094,'#143e37')
  letrero(placa,t==='fotometro'?'Uso libre':pesos(precio(t)),0,-.267,.029,.47,.082,'#8c4828')
  batch(placa);equipos.push(placa)
 })
 batch(fijo)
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
    b.font=(i===1?'bold 73':'bold 43')+'px Arial'
    b.fillText(l,216,[52,140,201,267,332,399][i],411)
   })
   fondo.needsUpdate=true
  }
 }else{
  box(obj,iron,0,-.017,0,.061,.115,.054,.011)
  const pieza=group(obj,0,.031,0)
  carcasa(pieza,tipo,ivory)
  pieza.scale.setScalar(.68);pieza.rotation.set(-1.17,-.455,.08)
 }
 g.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 return {g,pintar}
}
export function luminaria(padre,tipo){
 const g=group(padre),pendiente=group(g)
 const difusor=new T.MeshBasicMaterial({color:ivory})
 const base=group(g)
 carcasa(base,tipo,difusor);batch(base)
 base.userData.mando='cuerpo'
 const reloj=group(g,.146,.083,.012),agujas=[]
 box(reloj,oro,0,0,0,.156,.11,.098,.013)
 for(const s of [-1,1]){
  cyl(reloj,gris,0,0,s*.051,.043,.016).rotation.x=Math.PI/2
  const inicio=group(reloj,0,0,s*.061),fin=group(reloj,0,0,s*.065)
  box(inicio,ivory,0,.016,0,.007,.032,.003)
  box(fin,oro,0,.012,0,.008,.024,.003)
  agujas.push({s,inicio,fin})
 }
 reloj.userData.mando='reloj'
 const cuerda=group(g,-.145,.088,0)
 box(cuerda,copper,0,0,0,.107,.115,.1,.013)
 for(const s of [-1,1])ring(cuerda,ivory,0,0,s*.052,.032,.005).rotation.x=Math.PI/2
 cuerda.userData.mando='polea'
 for(const d of [-1,1])cyl(pendiente,gris,d*.196,.5,0,.004,1,.004,7)
 box(pendiente,iron,0,.998,0,.47,.011,.053)
 batch(pendiente)
 const haz=new T.Mesh(new T.CylinderGeometry(.061,.218,1,22,1,true),
  new T.MeshBasicMaterial({color:tipo==='hps'?0xffbf5f:0xfff2b4,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.05}))
 g.add(haz);haz.scale.x=1.73;haz.raycast=()=>{}
 g.name=nombres[tipo]
 return {g,objetivos:[base,reloj,cuerda],estado:(h,suspension,fuerza,visible,l)=>{
  g.visible=visible
  for(const {s,inicio,fin} of agujas){
   inicio.rotation.z=-s*l.inicio*Math.PI/12
   fin.rotation.z=-s*l.fin*Math.PI/12
  }
  pendiente.scale.y=suspension
  haz.visible=fuerza>0
  haz.material.opacity=.048*fuerza
  haz.scale.y=h-.068
  haz.position.y=-h*.5-.034
  difusor.color.set(fuerza?tipo==='hps'?0xffd780:0xfffef0:0x71807e)
 }}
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
