import {T,group,box,beam,cyl,ball,batch,standard,pi} from '../art.js'
import {mano20} from '../qx/manos.js'
import {power,triggerAngle} from '../grip.js'
const negro=0x282f32,naranja=0xe25722
const metal=standard(0xc8d0d2,{roughness:.35,metalness:.32})
const canto=standard(0x929ea5,{roughness:.43,metalness:.3})
export function tijera(scene){
 const g=group(scene),caras=[]
 g.name='Escalera telescópica de doble acceso'
 g.visible=false
 for(const s of [-1,1]){
  const cara=group(g),alto=group(cara),bajo=group(cara)
  for(const k of [-1,1]){
   const x=k*.26
   box(bajo,metal,x,.82,0,.063,1.55,.081,.006)
   box(bajo,canto,x,.82,.041*s,.023,1.49,.002)
   box(alto,metal,k*.212,-.91,0,.049,1.84,.064,.004)
   for(let i=1;i<=6;i++)ball(alto,negro,k*.212,-i*.255,s*.033,.009,.009,.004)
   beam(bajo,metal,[x,.48,0],[k*.371,.039,0],.059,.079)
   box(bajo,negro,k*.371,.052,0,.083,.094,.115,.014)
   box(bajo,negro,x,1.49,0,.078,.115,.093,.009)
   cyl(bajo,naranja,x+k*.045,1.49,0,.032,.024).rotation.z=pi/2
   box(bajo,negro,x,1.095,s*.043,.045,.46,.004)
   for(let j=0;j<5;j++)box(bajo,naranja,x,.924+.022*j,s*.046,.032,.009,.003)
   cyl(alto,negro,k*.235,0,0,.07,.086).rotation.z=pi/2
   cyl(alto,naranja,k*.283,0,0,.041,.018).rotation.z=pi/2
  }
  for(let i=1;i<=6;i++){
   const y=.254*i
   box(bajo,metal,0,y,.045*s,.51,.039,.079,.005)
   for(const k of [-1,1])box(bajo,naranja,.236*k,y,.049*s,.042,.046,.082,.006)
   for(const d of [-.02,0,.02])box(bajo,canto,0,y+.02,.045*s+d,.4,.003,.004)
  }
  batch(bajo);batch(alto)
  const tramos=Array.from({length:6},(_,i)=>box(alto,metal,0,-.245-i*.254,0,.411,.04,.072,.005))
  caras.push({s,cara,alto,bajo,tramos})
 }
 const guia=new T.MeshBasicMaterial({color:0x6bdfb5,transparent:true,opacity:.42,depthWrite:false})
 const marca=box(g,guia,0,.013,0,.86,.01,1)
 function poner(l,previa,error=false,abierta=1){
  g.visible=true;g.position.set(l.x,0,l.z);g.rotation.y=l.a
  marca.visible=previa;guia.color.set(error?0xf87251:0x68e3b2);marca.scale.z=l.huella.d
  const base=l.base*(.17+.83*abierta)
  const largo=Math.hypot(l.altura,base)
  for(const {s,cara,alto,bajo,tramos} of caras){
   cara.position.z=s*base
   cara.rotation.x=-s*Math.atan2(base,l.altura)
   alto.position.y=largo
   bajo.scale.y=Math.min(1,largo/1.8)
   alto.scale.y=Math.min(1,largo/1.9)
   tramos.forEach(t=>t.visible=largo+t.position.y>1.63)
  }
 }
 return {g,poner}
}
export function silicona(){
 const g=new T.Group(),cuerpo=group(g),gatillo=group(g,0,.0625,-.044)
 const mano=mano20({largo:.33,detalle:2})
 g.name='Pistola de silicona'
 g.add(mano.root)
 box(cuerpo,negro,0,0,0,.034,.145,.039,.01)
 box(cuerpo,naranja,0,.052,-.014,.047,.047,.091,.009)
 box(gatillo,naranja,0,-.043,0,.022,.092,.014,.005)
 const eje=(c,r,h,z,b=r)=>{const p=cyl(cuerpo,c,0,.09,z,r,h,b,32);p.rotation.x=-pi/2;return p}
 eje(0xfff4de,.033,.241,-.128)
 eje(0x216b64,.0334,.105,-.105)
 eje(naranja,.034,.012,-.166)
 eje(negro,.039,.015,-.245)
 eje(negro,.038,.018,-.007)
 eje(0xf3ede1,.003,.092,-.298,.015)
 eje(canto,.005,.12,.054)
 eje(negro,.022,.012,.115)
 for(const s of [-1,1])box(cuerpo,naranja,s*.034,.079,-.125,.008,.017,.23,.003)
 batch(cuerpo)
 let previo
 const punta=new T.Vector3()
 function apuntar(b,ancho,alto,vertical){
  const t=b?.aprieta?1:0
  if(previo!==t){mano.update(power(1.72,t));previo=t}
  gatillo.rotation.x=triggerAngle(t)
  if(!b){
   g.position.set(.178,-.195,-.368)
   g.rotation.set(.155,.255,-.08,'YXZ')
   return
  }
  // La punta del cono en coordenadas de la cámara de las manos.
  // Despejar el centro del pincel para ver el borde de la silicona.
  const z=.85,escala=2*z*Math.tan(34*pi/180)/alto
  // Entrar de lado si el jugador subió por un extremo de la fisura.
  g.rotation.set(vertical?.19:.94,vertical?1.04:.3,-.17,'YXZ')
  punta.set(0,.09,-.344).applyQuaternion(g.quaternion)
  g.position.set((b.x-ancho/2+b.radio*(vertical?.88:.24))*escala,(alto/2-b.y-b.radio*(vertical?.24:.88))*escala,-z).sub(punta)
 }
 apuntar()
 return {g,apuntar}
}
