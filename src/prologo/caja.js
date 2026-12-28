import {raton} from '../menu/raton.js'
import {T,group,pi} from '../art.js'
import {mano20} from '../qx/manos.js'
import {caja20,papel20} from '../qx/poses20.js'
import {precision,envolver} from '../agarres.js'
import {prepararInterior} from './interior.js'
import {nota} from './envio.js'

const pasos=[
 ['↓','Tira de la cinta hacia abajo',0,1,'ArrowDown'],
 ['←','Abre la solapa izquierda',-1,0,'ArrowLeft'],
 ['→','Abre la solapa derecha',1,0,'ArrowRight'],
 ['↑','Levanta la tarjeta de Cata',0,-1,'ArrowUp'],
 ['↓','Guarda la tarjeta en Mensajes',0,1,'ArrowDown'],
 ['←','Retira la bandeja con la pala y los seis sobres',-1,0,'ArrowLeft'],
 ['↑','Saca el regador',0,-1,'ArrowUp']
]
export function paquete(ctx,terminar){
 const mesa=ctx.objects.get('meson')
 const g=group(mesa.node,0,mesa.h+.002,.19)
 g.name='Regalo de Cata';g.visible=false
 const carga=new T.Group()
 carga.name='Paquete de Cata en las manos'
 const manos=[true,false].map(mirror=>mano20({mirror,detalle:2,largo:.385}))
 const pie=document.createElement('aside')
 pie.className='cata-guia';pie.hidden=true
 pie.innerHTML='<b></b><div><strong></strong><span></span><small></small><div><i></i></div></div>'
 document.body.append(pie)
 const [muestra,titulo,frase,ayuda,barra]=pie.querySelectorAll('b,strong,span,small,i')
 const datos=()=>ctx.datos.prologo
 const indice=()=>Math.min(datos().paso||0,6)
 const foco=new T.Vector3(),origen=new T.Vector3(),destino=new T.Vector3()
 let b,interior,abierta=false,progreso=0,arrastre=null,flecha='',ubicacion='',aspecto=0
 function mano(j,p,x,y,z,angulo=0,giro=0){
  const m=manos[j]
  m.root.visible=true
  m.root.position.set(x,y,z);m.root.rotation.set(angulo,giro,0,'YXZ')
  m.update(p)
 }
 function animar(i,k){
  for(const m of manos)m.root.visible=false
  if(!abierta)return
  if(i===0){
   mano(1,precision(.05),0,.373,-.295+.59*k,-1.19)
  }else if(i===1||i===2){
   const s=i===1?-1:1,a=k*2.02
   mano(i-1,precision(.06),s*(.2-.181*Math.cos(a)),.373+.181*Math.sin(a),.08,-1.16,s*.17)
  }else if(i===4||i===3&&k>.18){
   const t=interior.tarjeta
   mano(1,papel20(0,15,.15,-3),t.position.x,t.position.y,t.position.z,t.rotation.x,t.rotation.y)
  }else if(i===5&&k>0){
   mano(0,precision(.08),-.18-.63*T.MathUtils.smoothstep(k,.32,1),.329+.158*T.MathUtils.smoothstep(k,0,.45),.057,-1.16)
  }else if(i===6&&k>0){
   mano(0,envolver(),-.159,interior.regador.position.y,.062,-.13)
  }
 }
 function actualizar(){
  if(!g.visible)return
  const i=indice(),[dir,accion]=pasos[i],k=progreso
  b.abrir(Math.min(3,i),i<3?k:0)
  interior.paso(i,k,abierta,foco)
  animar(i,k)
  if(!abierta||muestra.dataset.paso===String(i))return
  muestra.dataset.paso=i
  const modo={'↓':'abajo','↑':'arriba','←':'izquierda','→':'derecha'}[dir]
  muestra.innerHTML=ctx.prefs.ayudas&&!ctx.tactil?raton(ctx.prefs.quieto,modo):''
  ayuda.innerHTML=ctx.tactil?'Desliza en la dirección indicada.':
   'Arrastra con el clic izquierdo o mantén <kbd>'+dir+'</kbd>　·　<kbd>Esc</kbd> Volver'
  titulo.textContent=dir+'   '+accion+'   ·   '+(i+1)+' / 7'
  frase.textContent=i===6?'Los sobres y las herramientas quedarán en la repisa del fondo.':''
  pie.setAttribute('aria-label',i===4?nota.join(' ')+' Con cariño, Cata.':accion)
 }
 function mostrar(modelo,lugar){
  if(b===modelo&&lugar===ubicacion)return
  b=modelo;ubicacion=lugar
  const llevando=lugar==='manos',padre=llevando?carga:g
  g.visible=!llevando
  padre.add(b.raiz,...manos.map(m=>m.root))
  b.raiz.visible=true;b.sombra.visible=!llevando
  b.raiz.position.set(0,0,0);b.raiz.rotation.y=llevando?0:pi/2
  if(llevando){
   ctx.equipar('paquete-cata',carga)
   for(const j of [0,1])mano(j,caja20(),(j*2-1)*(b.w/2+.04),.231,b.d/2-.077)
   paso(0)
  }else{
   if(ctx.util==='paquete-cata')ctx.equipar(null)
   interior??=prepararInterior(ctx,g)
   progreso=datos().avances||0;actualizar()
  }
  padre.updateWorldMatrix(true,true)
 }
 function ocultar(){
  if(ctx.util==='paquete-cata')ctx.equipar(null)
  g.visible=abierta=false;ubicacion='';b=null;pie.hidden=true
 }
 function abrir(){
  if(!g.visible)return false
  muestra.dataset.paso='';abierta=true;pie.hidden=false;flecha='';arrastre=null;progreso=datos().avances||0
  encuadrar();actualizar();progresoGuia()
  return true
 }
 function cerrar(){
  abierta=false;arrastre=null;flecha='';pie.hidden=true
  datos().avances=progreso
  ctx.guardar();actualizar()
 }
 function progresoGuia(){barra.style.width=((indice()+progreso)*100/7)+'%'}
 function avanzar(dx,dy){
  if(!abierta)return
  const i=indice(),[,,ax,ay]=pasos[i]
  const avance=Math.max(0,ax*dx+ay*dy)
  if(!avance)return
  progreso=Math.min(1,progreso+avance/Math.max(70,Math.min(135,innerHeight*.14)))
  if(progreso>=1){
   arrastre=null;flecha=''
   ctx.sonido(i===0?'cinta':'hoja')
   progreso=0;datos().avances=0
   if(i===6){
    const r=ctx.viveroAccion({tipo:'regalo'})
    if(!r.ok&&!ctx.juego.leer().vivero.regalo){ctx.avisar(r.mensaje);actualizar();return}
    datos().paso=7;terminar();return
   }
   datos().paso=i+1
   ctx.guardar()
  }
  actualizar();progresoGuia()
 }
 function puntero(e){
  if(e.type==='pointerdown'&&e.button===0)arrastre=[e.clientX,e.clientY]
  if(e.type==='pointermove'&&arrastre){
   const [x,y]=arrastre;arrastre=[e.clientX,e.clientY]
   avanzar(e.clientX-x,e.clientY-y)
  }
  if(arrastre&&(e.type==='pointerup'||e.type==='pointercancel')){arrastre=null;datos().avances=progreso;ctx.guardar()}
 }
 function tecla(k){flecha=k===pasos[indice()][4]?k:''}
 function encuadrar(){
  const cam=ctx.camera,tan=Math.tan(cam.fov*pi/360)
  const f=Math.max(.45/cam.aspect,.434)/tan
  const a=.335,co=Math.cos(a),si=Math.sin(a)
  // Reservar la parte inferior para la guía sin ocultar el borde cercano.
  origen.set(0,.342+f*co,.084+f*si)
  const cerca=Math.max(.175/cam.aspect,.153)/tan
  foco.set(0,origen.y-cerca*co+.035*si,origen.z-cerca*si-.035*co)
  cam.position.copy(g.localToWorld(origen))
  cam.lookAt(g.localToWorld(destino.set(0,.342,.084)))
  cam.updateMatrixWorld();aspecto=cam.aspect
 }
 function paso(dt){
  if(ubicacion==='manos'){
   const balanceo=ctx.prefs.quieto?0:ctx.ctrl.player.bob||0
   const escala=Math.min(1,.89*ctx.camera.aspect)
   carga.position.set(0,-.143-.36*escala+.006*Math.sin(balanceo),-.76)
   carga.rotation.x=.06
   carga.scale.setScalar(escala)
  }
  if(!abierta)return
  const cambio=aspecto!==ctx.camera.aspect
  encuadrar()
  if(cambio)actualizar()
  if(flecha){
   const [,,dx,dy]=pasos[indice()]
   avanzar(dx*dt*260,dy*dt*260)
  }
 }
 return {mostrar,ocultar,abrir,cerrar,paso,puntero,tecla,get visible(){return g.visible},get llevando(){return ubicacion==='manos'}}
}
