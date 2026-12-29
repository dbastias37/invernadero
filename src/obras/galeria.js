import {rotular} from '../idioma/impresion.js'
import {fuenteRotulo} from '../rotulos.js'
import {T,group,box,sign,wood,pi,batch} from '../art.js'
import {footprint,huellaMueble,rect,validGround,connected,touches,overlap} from '../physics.js'

const obras={
 germinar:'Guía de siembra',riego:'Guía de riego',valle:'Valle al alba',luna:'Jardín lunar',amapola:'Amapolas'
}
const estantes={'estante-bajo':'Repisa baja de roble','estante-alto':'Repisa alta de musgo'}
const ancho=.67,alto=.855
function impresion(id){
 return (b,w,h)=>{
  b.scale(w/600,h/780)
  const elipse=(x,y,rx,ry,a,c)=>{
   b.beginPath();b.ellipse(x,y,rx,ry,a,0,pi*2);b.fillStyle=c;b.fill()
  }
  const linea=(x,y,u,v,c,k)=>{
   b.beginPath();b.moveTo(x,y);b.lineTo(u,v);b.strokeStyle=c;b.lineWidth=k;b.stroke()
  }
  const letra=(t,x,y,f,c,l=510)=>{
   b.fillStyle=c;b.font=f;b.fillText(rotular(t),x,y,l)
  }
  const hoja=(x,y,tam,a,c)=>{
   b.save();b.translate(x,y);b.rotate(a)
   elipse(0,-tam*.5,tam*.195,tam*.55,0,c)
   linea(0,0,0,-tam*.84,'#f5d288',1.7);b.restore()
  }
  const noche=id==='luna',monte=id==='valle',flor=id==='amapola'
  const tinta='#194f44',papel='#fff0cc',rojo='#c75536'
  b.fillStyle=noche?'#143b47':monte?'#f4be86':papel;b.fillRect(0,0,600,780)
  if(noche||monte||flor){
   if(!flor){
    elipse(noche?375:198,216,114,114,0,noche?'#fff0bf':'#ffe5ab')
    for(let i=0;i<5;i++){
     b.fillStyle=(noche?['#31586b','#357373','#235557','#153738','#0e292f']:['#cc8057','#b95440','#8c4544','#375957','#1c443e'])[i]
     b.beginPath();b.moveTo(0,780)
     for(let x=0;x<=600;x+=10)b.lineTo(x,324+i*86+60*Math.sin(x*.008+i*2)+26*Math.sin(x*.019-i))
     b.lineTo(600,780);b.fill()
    }
    if(noche)for(let k=0;k<42;k++)elipse((k*173)%580,32+k*57%230,2,2,0,papel)
   }else elipse(325,342,224,224,0,'#f5cb89')
   for(let i=0;i<7;i++){
    const x=63+i*79,y=(flor?151:420)+i*159%213
    const c=flor?tinta:noche?'#68a59a':'#88a671'
    linea(280+i*8,790,x,y,c,5)
    for(let j=1;j<=5;j++){
     const t=j/7
     hoja(x*(1-t)+(280+i*8)*t,y*(1-t)+790*t,52+9*j,(j%2?1:-1)*.88,c)
    }
    if(flor||noche)for(let j=0;j<6;j++){
     const a=j*pi/3
     elipse(x+26*Math.cos(a),y+26*Math.sin(a),31,24,a,noche?papel:i%2?rojo:'#e67952')
    }
    if(flor||noche)elipse(x,y,15,15,0,flor?'#483041':'#f7c664')
   }
  }else{
   const agua=id==='riego'
   b.textAlign='center'
   letra('CUADERNO  DE  CULTIVO     /     0'+(agua?2:1),300,69,fuenteRotulo(19),rojo)
   letra(agua?'Antes de regar':'De semilla a brote',300,139,fuenteRotulo(51),tinta)
   linea(45,172,555,172,tinta,2)
   const filas=agua?[['Toca la tierra','Revisa la humedad.'],['Riega despacio','Apunta al sustrato.'],['Deja escurrir','Vacía el plato.']]:
    [['Prepara','Humedece la mezcla.'],['Siembra','Mira la profundidad del sobre.'],['Observa','Mantén la humedad sin encharcar.']]
   for(const [i,[t,sub]] of filas.entries()){
    const y=275+i*166
    elipse(120,y,67,67,0,'#f0d8a2')
    b.fillStyle=rojo;b.fillRect(80,y+3,80,38)
    b.fillStyle='#70402b';b.fillRect(73,y-5,94,13)
    if(!agua&&i===2){
     linea(120,y,120,y-35,tinta,4)
     hoja(120,y-23,41,.93,tinta);hoja(120,y-17,39,-.91,'#699557')
    }else if(!agua&&i===1)elipse(120,y-14,14,8,-.3,tinta)
    else if(agua&&i===2)linea(73,y+49,167,y+49,tinta,6)
    else for(let j=-1;j<=1;j++)elipse(120+23*j,y-26+j*6,5,12,.3,'#327b90')
    b.textAlign='left'
    letra(t,218,y-9,fuenteRotulo(36),tinta,335)
    letra(sub,218,y+33,fuenteRotulo(25,'normal'),tinta,340)
    linea(45,y+82,555,y+82,'#be9e67',1.5)
   }
  }
  b.lineWidth=2;b.strokeStyle=noche||monte?'#fbe1ab':'#bd995b';b.strokeRect(17,17,566,746)
 }
}
function marco(tipo){
 const g=new T.Group()
 box(g,wood(0x88472c),0,0,.023,ancho,alto,.046,.009)
 box(g,0xe0b469,0,0,.048,ancho-.038,alto-.038,.009)
 sign(g,0,0,.055,ancho-.058,alto-.058,0,impresion(tipo))
 return batch(g)
}
export function crearGaleria(ctx){
 const {scene,objects,ctrl,avisar,sonido}=ctx
 const raiz=group(scene),piezas=new Map(),previas=new Map()
 const datos=()=>ctx.datos.obras
 let giro=0
 const modelo=tipo=>{
  if(!piezas.has(tipo))piezas.set(tipo,marco(tipo))
  return piezas.get(tipo)
 }
 function situar(t){
  const g=modelo(t.tipo)
  raiz.add(g);g.visible=true
  g.position.set(t.x,t.y,t.lado===1?.024:9.576)
  g.rotation.y=t.lado===1?0:pi;g.updateWorldMatrix(true,true)
 }
 function iniciar(){
  datos().marcos??=[]
  for(const t of datos().marcos)if(Object.hasOwn(obras,t.tipo))situar(t)
  for(const id in estantes){
   const o=objects.get(id)
   o.node.visible=o.node.position.x!==12||o.node.position.z!==4||[...objects.values()].some(a=>a.parent===o)||!!datos().repisas?.[id]
  }
 }
 function ocultar(){for(const g of previas.values())g.visible=false}
 function salir(){
  ocultar();raiz.clear()
  for(const id in estantes)objects.get(id).node.visible=false
 }
 function elegir(tipo){
  giro=0;ctx.equipar(tipo)
  avisar(Object.hasOwn(obras,tipo)?'Apunta a una pared. E para colgar o Q para devolver a Decoración.':'Mira el suelo. R para girar y E para instalar.')
 }
 function opciones(){
  const disponibles=Object.keys(obras).filter(id=>!datos().marcos.some(t=>t.tipo===id))
  return [...disponibles.map(id=>[id,obras[id],'lamina',()=>elegir(id)]),
   ...Object.keys(estantes).filter(id=>!objects.get(id).node.visible).map(id=>[id,estantes[id],'estante',()=>elegir(id)])]
 }
 function foco(){
  ocultar()
  if(ctx.enModal||ctrl.moving)return
  const {origin:o,direction:v}=ctx.ray.ray,tipo=ctx.util
  if(o.x<=0||o.x>=8.4)return
  if(!tipo){
   const t=datos().marcos.find(a=>piezas.has(a.tipo)&&ctx.ray.intersectObject(modelo(a.tipo),true).length)
   if(!t)return
   return {id:t.tipo,prioridad:72,texto:'E · Reubicar '+obras[t.tipo],usar(){
    datos().marcos.splice(datos().marcos.indexOf(t),1)
    modelo(t.tipo).removeFromParent();elegir(t.tipo);ctx.guardar()
   }}
  }
  const mueble=Object.hasOwn(estantes,tipo)
  if(!mueble&&!Object.hasOwn(obras,tipo))return
  const aviso=texto=>({id:tipo,prioridad:91,texto})
  const lado=v.z<0?1:-1,z=lado===1?.024:9.576
  const t=mueble?-o.y/v.y:(z-o.z)/v.z
  if(!(t>0&&t<3.65))return aviso(mueble?'Apunta a un espacio del piso · Q para guardar':'Apunta a una pared lateral · Q para guardar')
  const x=o.x+t*v.x,y=o.y+t*v.y
  let g,instalar
  if(mueble){
   const a=objects.get(tipo),b=rect(x,o.z+t*v.z,a.w,a.d,giro)
   const otros=[...objects.values()].filter(n=>!n.parent&&n.node.visible&&!n.prologoInactivo).map(huellaMueble)
   const agua=footprint(objects.get('agua'))
   if(x>8.4||!validGround(b,otros,ctrl.player,agua)||touches(b,o.x,o.z)||datos().decoracion.some(d=>overlap(b,rect(d.x,d.z,.66,.46,d.giro))))
    return aviso('Busca piso libre sin bloquear el paso · R para girar')
   if(!previas.has(tipo)){
    const vista=a.node.clone()
    vista.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.transparent=true;n.material.opacity=.59;n.material.depthWrite=false;n.castShadow=false}})
    scene.add(vista);previas.set(tipo,vista)
   }
   g=previas.get(tipo);g.position.set(x,0,b.z);g.rotation.y=giro
   instalar=()=>{
    if(!connected([...otros,b],ctrl.player,agua)){avisar('Deja espacio para pasar hasta el invernadero.');return false}
    a.node.position.copy(g.position);a.node.rotation.y=giro;a.node.visible=true
    a.node.updateWorldMatrix(true,true);ctrl.guardarDistribucion()
    datos().repisas??={};datos().repisas[tipo]=true
    return true
   }
  }else{
   const propuesta={tipo,x,y,lado}
   if(x<.49||x>7.91||y<1.49||y>2.44||lado===-1&&x>5.98||ctx.juego.leer().sede==='pasaje'&&x<3.62||
    datos().marcos.some(t=>lado===t.lado&&Math.abs(x-t.x)<ancho+.037&&Math.abs(y-t.y)<alto+.037)||
    [...objects.values()].some(a=>!a.parent&&a.node.visible&&a.kind==='large'&&a.h>y-alto/2&&overlap(footprint(a),rect(x,z,ancho,.18))))
    return aviso('Busca otro espacio libre en la pared, lejos del taller.')
   if(!previas.has(tipo)){
    const vista=modelo(tipo).clone()
    scene.add(vista);previas.set(tipo,vista)
   }
   g=previas.get(tipo);g.position.set(x,y,z);g.rotation.y=lado===1?0:pi
   instalar=()=>{datos().marcos.push(propuesta);situar(propuesta);return true}
  }
  g.visible=true
  return {...aviso(mueble?'E · Instalar repisa   R · Girar   Q · Guardar':'E · Colgar '+obras[tipo]+'   Q · Guardar'),usar(){
   if(!instalar())return
   ocultar();ctx.equipar(null);sonido('elegir');ctx.guardar()
  }}
 }
 return {foco,iniciar,salir,opciones,tecla(k){
  if(k!=='KeyR'||!Object.hasOwn(estantes,ctx.util))return false
  giro=(giro+pi/2)%(pi*2);return true
 }}
}
