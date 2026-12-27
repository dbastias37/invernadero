import {raton} from '../menu/raton.js'
import {T,group,box,sign,pi} from '../art.js'
import {mano20} from '../qx/manos.js'
import {clips} from '../estudio/manos/motor.js'
import {montaje} from '../estudio/manos/acciones.js'

const pasos=[
 ['↓','Corta la cinta hacia ti',0,1,'ArrowDown',935,1320],
 ['←','Abre la solapa izquierda',-1,0,'ArrowLeft',140,530],
 ['→','Abre la solapa derecha',1,0,'ArrowRight',530,940],
 ['↑','Dobla la solapa del fondo',0,-1,'ArrowUp',940,1350],
 ['↓','Dobla la solapa del frente',0,1,'ArrowDown',1350,1720],
 ['←','Aparta el papel de embalaje',-1,0,'ArrowLeft',1720,2350],
 ['↑','Saca los sobres y las herramientas',0,-1,'ArrowUp',0,480]
]
export function paquete(ctx,terminar){
 const mesa=ctx.objects.get('meson')
 const g=group(mesa.node,0,mesa.h+.002,.144)
 g.name='Regalo de Cata';g.visible=false;g.rotation.y=pi/2
 const caja=group(g,0,0,.067)
 const manos=[true,false].map(mirror=>{
  const m=mano20({mirror,detalle:2,largo:.385})
  caja.add(m.root);m.root.visible=false
  return m
 })
 const interior=group(caja,0,.08,-.067)
 for(let j=0;j<6;j++){
  const sobre=group(interior,(j-2.5)*.04,.018+j*.002,0)
  sobre.rotation.y=(j-2.5)*.08
  box(sobre,0xffefcd,0,0,0,.086,.009,.122,.003)
  box(sobre,[0x639a36,0xde873f,0xae7142,0xcd4339,0x55997c,0x825aae][j],0,.005,0,.073,.002,.086)
 }
 const letrero=sign(caja,0,.128,-.067,.286,.155,0,(b,w,h)=>{
  b.fillStyle='#fff6d8';b.fillRect(0,0,w,h)
  b.strokeStyle='#d4bb92';b.lineWidth=4;b.strokeRect(14,14,w-28,h-28)
  b.fillStyle='#254d3a';b.textAlign='center';b.font='italic bold 72px JardinHoja, Georgia';b.fillText('Para el primer día',w/2,118)
  b.font='italic 50px JardinHoja, Georgia'
  const versos=['Guardé el sobre más chico dentro','del más grande. Me pareció un sistema','excelente hasta que tuve que escribirte esto.']
  versos.forEach((t,i)=>b.fillText(t,w/2,218+72*i,w-90))
  b.fillStyle='#ad553c';b.fillText('Con cariño, Cata',w/2,480)
 })
 letrero.rotation.x=-pi/2
 letrero.visible=interior.visible=false
 const pie=document.createElement('aside')
 pie.className='cata-guia';pie.hidden=true
 pie.innerHTML='<div><strong></strong><span></span><small>Arrastra con clic izquierdo o mantén la flecha indicada. Esc para volver.</small><div><i></i></div></div>'
 document.body.append(pie)
 const muestra=document.createElement('b')
 pie.prepend(muestra)
 const [titulo,frase]=pie.querySelectorAll('strong,span'),barra=pie.querySelector('i')
 let anims,ultimo='',abierta=false,progreso=0,arrastre=null,flecha='',activo=false
 const datos=()=>ctx.datos.prologo
 const indice=()=>Math.min(datos().paso||0,6)
 Promise.all(['cinta','caja','alcanzar'].map(id=>montaje(clips.find(q=>q.id===id)))).then(a=>{
  anims=a
  for(const toma of a)caja.add(toma.g)
  if(g.visible)actualizar()
 })
 function actualizar(){
  if(!anims)return
  const i=indice(),[dir,accion,,,,a,z]=pasos[i],k=progreso,t=a+(z-a)*k
  const id=[i,k,abierta].join('-')
  if(ultimo===id)return
  ultimo=id
  const activo=i===0?0:i===6?2:1
  const toma=anims[activo]
  // Las tomas del estudio están definidas en la mesa local. Se muestrean
  // estando en ese sistema para que la herramienta y las manos viajen juntas.
  for(const q of anims)q.g.visible=q===toma
  toma.g.removeFromParent()
  const objetivos=toma.pose(t,1)
  caja.add(toma.g)
  if(toma.datos.cutter)toma.datos.cutter.visible=abierta&&activo===0
  manos.forEach((m,j)=>{
   const d=objetivos[j]
   m.root.visible=abierta&&!!d
   if(!m.root.visible)return
   m.root.position.copy(d.v);m.root.quaternion.copy(d.q);m.update(d.p)
  })
  interior.visible=i>=3
  interior.position.y=.08+(i===6?k*.148:0)
  letrero.visible=i===6
  letrero.position.y=.128+k*.18
  letrero.rotation.x=-1.33+k*.33
  if(muestra.dataset.paso!==dir){
   muestra.dataset.paso=dir
   const modo={'↓':'abajo','↑':'arriba','←':'izquierda','→':'derecha'}[dir]
   muestra.innerHTML=ctx.prefs.ayudas&&!ctx.tactil?raton(ctx.prefs.quieto,modo):''
   pie.querySelector('small').innerHTML=matchMedia('(pointer:coarse)').matches?'Desliza en la dirección indicada.':
    'Arrastra con el clic izquierdo o mantén <kbd>'+dir+'</kbd>　·　<kbd>Esc</kbd> Volver'
  }
  titulo.textContent=dir+'   '+accion+'   ·   '+(i+1)+' / 7'
  frase.textContent=i===6?'La pala y la regadera van a la repisa del fondo. Los seis sobres quedan a media altura.':''
  barra.style.width=((i+k)*100/7)+'%'
 }
 function mostrar(valor){
  activo=valor;g.visible=valor
  if(valor&&!abierta){progreso=datos().avances||0;actualizar()}
 }
 function abrir(){
  if(!activo)return false
  muestra.dataset.paso='';abierta=true;pie.hidden=false;flecha='';arrastre=null;progreso=datos().avances||0
  ultimo='';actualizar();encuadrar()
  return true
 }
 function cerrar(){
  abierta=false;arrastre=null;flecha='';pie.hidden=true
  datos().avances=progreso
  ctx.guardar()
  actualizar()
 }
 function avanzar(dx,dy){
  if(!abierta||!anims)return
  const i=indice(),[,,ax,ay]=pasos[i]
  const avance=Math.max(0,ax*dx+ay*dy)
  if(!avance)return
  progreso=Math.min(1,progreso+avance/Math.max(70,Math.min(135,innerHeight*.14)))
  if(progreso>=1){
   arrastre=null;flecha=''
   ctx.sonido('hoja')
   progreso=0;datos().avances=0
   if(i===6){
    const r=ctx.viveroAccion({tipo:'regalo'})
    if(!r.ok&&!ctx.juego.leer().vivero.regalo){ctx.avisar(r.mensaje);return}
    datos().paso=7;ctx.guardar();terminar();return
   }
   datos().paso=i+1
   ctx.guardar()
  }
  actualizar()
 }
 function puntero(e){
  if(e.type==='pointerdown'&&e.button===0)arrastre=[e.clientX,e.clientY]
  if(e.type==='pointermove'&&arrastre){
   const [x,y]=arrastre;arrastre=[e.clientX,e.clientY]
   avanzar(e.clientX-x,e.clientY-y)
  }
  if(e.type==='pointerup'||e.type==='pointercancel'){arrastre=null;datos().avances=progreso;ctx.guardar()}
 }
 function tecla(k){flecha=k===pasos[indice()][4]?k:''}
 function encuadrar(){
  const cam=ctx.camera
  const f=Math.max(.375/cam.aspect,.32)/Math.tan(cam.fov*pi/360)
  cam.position.copy(g.localToWorld(new T.Vector3(0,.14+f*.847,f*.531)))
  cam.lookAt(g.localToWorld(new T.Vector3(0,.14,0)))
  cam.updateMatrixWorld()
 }
 function paso(dt){
  if(!abierta)return
  if(flecha){
   const [,,dx,dy]=pasos[indice()]
   avanzar(dx*dt*260,dy*dt*260)
  }
  if(abierta)encuadrar()
 }
 return {mostrar,abrir,cerrar,paso,puntero,tecla,get visible(){return activo},g}
}
