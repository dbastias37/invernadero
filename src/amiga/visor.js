import {ascenso} from './ascenso.js'
import {dibujarArticulaciones} from './estudio-patas.js'
import {descenso} from './descenso.js'
import {mueble} from './escenario.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {animadora,acciones,clamp,pies} from './animar.js'
import {fuente,caricia} from './accesorios.js'
import {vuelo} from './rutas.js'
import {pelota} from './pelota.js'

const $=id=>document.getElementById(id)
const ids=Object.keys(acciones)
const familias={
 'Paseos':['paso','prisa','trote','carrera','sigilo','rastro','saludar','volver'],
 'Saltos':['preparar','subir','cruzar','bajar','recibir'],
 'Atención':['olerAire','quieta','atenta','sentada','mirar','escuchar','oliendo','curiosa','punta','vigilar'],
 'Juego y cariño':['saludo','acecho','toque','jugar','caricia','frotar','amasar','lenta','maullar'],
 'Descanso':['vistazo','mimo','echada','pan','descansar','siesta','despertar','bostezo','estirar','arquear','sacudir'],
 'Aseo':['pata','cara','pecho','costado','bigotes'],
 'Comida y agua':['pedir','olerPlato','comer','beber','tragar']
}
const familia=k=>Object.keys(familias).find(x=>familias[x].includes(k))||'Otros'
const opciones={'Todos':ids,...familias}
if(ids.some(k=>familia(k)==='Otros'))opciones.Otros=ids.filter(k=>familia(k)==='Otros')
const animo={calma:'Tranquila',curiosa:'Curiosa',alegre:'Contenta',alerta:'Alerta',molesta:'Molesta',cansada:'Con sueño',mimosa:'Mimosa',hambrienta:'Con hambre',juguetona:'Juguetona'}
for(const k in animo)$('emocion').add(new Option(animo[k],k))
for(const k in opciones)$('filtro').add(new Option(k))
for(const lado of ['Del. D','Del. I','Tras. D','Tras. I']){
 const item=document.createElement('span')
 item.innerHTML='<i></i>'+lado
 $('apoyos').append(item)
}
$('apoyos').title='Patas delanteras y traseras · D derecha · I izquierda'

const canvas=document.querySelector('canvas')
const scene=new T.Scene()
const cam=new T.PerspectiveCamera(31,1,.01,22)
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch(err){$('fallo').hidden=false;throw err}
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFSoftShadowMap
const controles=new OrbitControls(cam,canvas)
controles.enableDamping=true
controles.enablePan=false
controles.maxPolarAngle=Math.PI*.49
controles.minDistance=.296
controles.maxDistance=6

const rig=animadora(),plato=fuente(),ovillo=pelota(),mano=caricia()
scene.add(mano)
mano.visible=false
const luz=new T.DirectionalLight(0xfff8f0,1.84)
const borde=new T.DirectionalLight(0xffdfad,1.68)
luz.position.set(-1.18,2.82,1.1)
borde.position.set(1.45,1.15,-1.73)
luz.castShadow=true
luz.shadow.mapSize.set(1536,1536)
Object.assign(luz.shadow.camera,{top:1.57,bottom:-1.5,left:-1.54,right:1.54,near:.1,far:7})
luz.shadow.camera.updateProjectionMatrix()
luz.shadow.bias=-.00031
luz.shadow.normalBias=.001
scene.add(luz,borde,rig.gato,plato.grupo,ovillo.grupo,new T.HemisphereLight(0xfffcf7,0xffdfc6,1.49))

// Una sola superficie transparente para la oclusión y las marcas de 10 cm.
// El desplazamiento de la regla corresponde al avance real de la locomoción.
const suelo=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.153}))
suelo.rotation.x=-Math.PI/2
suelo.receiveShadow=true
const marcas={
 marcha:{value:0},avance:{value:0},
 patas:{value:Array.from({length:4},()=>new T.Vector3(0,1,0))}
}
const sombra=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:marcas,
 vertexShader:`varying vec2 p;
 void main(){
  p=vec2(position.x,-position.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec2 p;
 uniform float marcha, avance;
 uniform vec3 patas[4];
 float banda(float d,float w){
  float a=.65*fwidth(d)+.00001;
  return 1.-smoothstep(w-a,w+a,abs(d));
 }
 void main(){
  vec2 q=p*vec2(8.,4.3);
  float a=.21*exp(-dot(q,q));
  for(int j=0;j<4;j++){
   vec2 delta=(p-patas[j].xz)*vec2(28.,25.);
   a+=.42*exp(-dot(delta,delta))*clamp(1.-patas[j].y*24.,0.,1.);
  }
  float dx=abs(p.x)-.19;
  float paso=mod(p.y+avance+.05,.10)-.05;
  float linea=banda(dx,.00067);
  float marca=banda(paso,.00146)*(1.-smoothstep(.012,.014,abs(dx)));
  float tinta=max(linea,marca)*(1.-smoothstep(.32,.63,abs(p.y)))*marcha;
  gl_FragColor=vec4(.27,.152,.063,a+.3*tinta);
 }`
}))
sombra.rotation.x=-Math.PI/2
sombra.position.y=.0003
scene.add(suelo,sombra)

const altoInicio=.67,altoFinal=.79
const bases=[mueble(altoInicio),mueble(altoFinal)],meson=mueble(1.04)
scene.add(...bases,meson)
const inicio={x:0,y:1.04,z:-.34},fin={x:0,y:0,z:.84}
const caida=descenso(inicio,fin,.34)
const origen={x:0,y:0,z:-.84},destino={x:0,y:1.04,z:.34}
const subida=ascenso(origen,destino,.34),espera=.23
const especiales={
 subida:{
  titulo:'Subida al mesón',duracion:subida.duracion+.86,
  texto:'Elige una fase para pausarla. Activa «Ver impulso de cerca» y usa las flechas para seguir la cadera, la rodilla y el corvejón.',
  hitos:[['1 · Flexión',espera+subida.impulso-.04],['2 · Impulso',espera+subida.despegue-.019],
   ['3 · Despegue',espera+subida.despegue+.006],['4 · Vuelo',espera+subida.cima-.132],
   ['5 · Apoyo',espera+subida.contacto+.041],['6 · Llegada',espera+subida.traseras+.054]]
 },
 retrato:{
  titulo:'Rostro y bigotes',duracion:8,
  texto:'Mueve el puntero para guiar su mirada. Acércate con la rueda para ver los párpados y cómo se abren los bigotes al olfatear.',
  hitos:[['Mirar',.61],['Olfatear',3.27],['Parpadear',5.6]]
 },
 dormir:{
  titulo:'Siesta en el mesón',duracion:9.4,
  texto:'Amiga oye que te acercas, levanta la cabeza y vuelve a dormirse. Aquí la espera es más corta que en la tienda.',
  hitos:[['Dormida',.86],['Mirada',3.43],['Caricia',5.73],['Reposo',8.4]]
 },
 caida:{
  titulo:'Bajada del mesón',duracion:caida.duracion+1,
  texto:'Elige una de las cuatro posturas para verla en pausa. Las patas delanteras reciben el peso antes que las traseras.',
  hitos:[['1 · Borde',.733+caida.acercar],['2 · Extensión',.972+caida.acercar],
   ['3 · Vuelo',.224+caida.contacto],['4 · Apoyo',.33+caida.contacto]]
 }
}
const maceta=meson.getObjectByName('Follaje')
const especial=()=>especiales[id]
let id='subida',modo='reset',pausa=false,auto=false,salto=null
let hz=60,cuadro=0,total=240,acumulado=0,anterior=performance.now()
let pasando=false,alimento=false,mostrarLana=false,pose,necesitaPintar=true,etapa=''
const raton={x:0,y:0,hasta:0}
canvas.addEventListener('pointermove',e=>{
 if(id!=='retrato'||e.buttons||pausa)return
 const b=canvas.getBoundingClientRect()
 raton.x=((e.clientX-b.left)/b.width-.5)*1.44
 raton.y=(.5-(e.clientY-b.top)/b.height)*.74
 raton.hasta=performance.now()+1560
})
function opcionesEspeciales(){
 for(const btn of document.querySelectorAll('#especiales button'))btn.setAttribute('aria-pressed',btn.dataset.id===id)
 $('detalle').hidden=!especial()
 $('opciones').replaceChildren()
 if(!especial())return
 $('explica').textContent=especial().texto
 for(const [nombre,tiempo] of especial().hitos){
  const b=document.createElement('button')
  b.textContent=nombre
  b.dataset.cuadro=Math.round(tiempo*hz)
  b.onclick=()=>{
   secuencia(false);reproducir(false)
   buscar(Number(b.dataset.cuadro));actualizarCamara(0)
  }
  $('opciones').append(b)
 }
}
for(const btn of document.querySelectorAll('#especiales button')){
 btn.onclick=()=>{secuencia(false);cambiar(btn.dataset.id);reproducir(true)}
}
let movimientoCamara=null,atenuar=1
const desplazamiento=new T.Vector3(),objetivo=new T.Vector3()
const fotogramas=[]
let estrecho=false,lapso=0,cuenta=0,proporcion=1.65
const duraciones={siesta:5,bostezo:3.55,sacudir:2.25,pedir:4.44,maullar:4.44,despertar:3.4,recibir:2.22,preparar:2.22,cara:4,pata:4.2}
const movimientos=()=>opciones[$('filtro').value].filter(x=>acciones[x])
const num=x=>String(x).padStart(2,'0')

function senalar(){
 const anterior=$('lista').querySelector('.on')
 anterior?.classList.remove('on')
 anterior?.removeAttribute('aria-current')
 const item=especial()?null:$('m-'+id)
 if(!item)return
 item.classList.add('on')
 item.setAttribute('aria-current','true')
 const caja=$('lista').getBoundingClientRect(),fila=item.getBoundingClientRect()
 if(fila.bottom>caja.bottom||fila.top<caja.top)item.scrollIntoView({block:'nearest'})
}
function lista(){
 $('lista').replaceChildren()
 const items=movimientos()
 $('cuenta').textContent=num(items.length)
 for(const key of items){
  const btn=document.createElement('button')
  btn.id='m-'+key
  btn.innerHTML='<span>'+num(ids.indexOf(key)+1)+'</span>'+acciones[key][0]+'<svg><use href="#sigue"/></svg>'
  btn.onclick=()=>{
   secuencia(false)
   if(key===id)buscar(0)
   else cambiar(key)
   reproducir(true)
  }
  $('lista').appendChild(btn)
 }
 senalar()
}
const aseo=k=>['pata','cara','pecho','costado'].includes(k)
const baja=k=>!!acciones[k]?.[1].lie
const sentada=k=>!!acciones[k]?.[1].sit
function orientar(vista,instantanea=false){
 modo=vista
 for(const boton of document.querySelectorAll('nav button'))boton.setAttribute('aria-pressed',boton.id===vista)
 const patas=modo==='patas',cerca=modo==='foco',perfil=modo==='perfil',ancho=cam.aspect
 const limpiar=aseo(id)
 document.querySelector('header').classList.toggle('detalle',cerca||patas)
 $('anatomia').hidden=!patas
 $('impulso').hidden=id!=='subida'
 $('impulso').setAttribute('aria-pressed',patas)
 $('impulso').querySelector('span').textContent=patas?'Ver salto completo':'Ver impulso de cerca'
 $('pista').hidden=!!salto||cerca
 const angulo=patas?-Math.PI*.5:perfil?(id==='subida'?-1:1)*Math.PI*.5:id==='subida'?(cerca?-.57:-1.89):id==='dormir'?(cerca?-.68:-1.05):id==='caida'?(cerca?.51:1.24):id==='retrato'?(cerca?.11:.69):
  id==='costado'?-1.95:limpiar||mostrarLana?-.84:alimento?-.96:id==='siesta'?-.65:
  cerca?.115:salto?1.29:pasando?1.11:.56
 const radio=patas?1.015:cerca?(id==='retrato'?.535:.635):id==='dormir'?1.014:id==='subida'?3.49:id==='caida'?3.18:salto?3.36:pasando?1.53:alimento?1.44:sentada(id)||baja(id)?1.275:1.55
 const margen=patas?.806:cerca?.821:id==='subida'?1.2:id==='caida'?1.14:id==='dormir'?1.3:salto?1.24:pasando||alimento||perfil?1.245:.88
 const d=radio*Math.max(1,margen/ancho)
 const h=patas?.041:perfil?.063:cerca?(limpiar?.026:.09):id==='dormir'?.276:id==='subida'?.119:id==='caida'?.15:alimento?.22:.168
 // Interpolar la órbita y la distancia por separado impide que la cámara
 // atraviese el cuerpo al pasar de la vista lateral a la pata levantada.
 const desde=new T.Spherical().setFromVector3(cam.position.clone().sub(controles.target))
 const vuelta=2*Math.PI
 const hasta=new T.Spherical(d*Math.hypot(1,h),Math.PI*.5-Math.atan(h),
  angulo+vuelta*Math.round((desde.theta-angulo)/vuelta))
 movimientoCamara={desde,hasta,t:instantanea?1:0}
 if(instantanea){
  meta();controles.target.copy(objetivo);cam.position.setFromSpherical(hasta).add(objetivo)
  controles.update()
  movimientoCamara=null
 }
 necesitaPintar=true
}
function meta(){
 if(modo==='patas'&&pose){
  objetivo.copy(pose.pelvis).lerp(pose.pies[2],.47).multiplyScalar(.01).add(rig.gato.position)
  objetivo.z+=.029;objetivo.y+=.045
 }else if(modo==='foco'&&pose){
  objetivo.copy(pose.cabeza).multiplyScalar(.01).add(rig.gato.position)
  if(estrecho)objetivo.y+=.015
  if(id==='retrato')objetivo.y+=.009
 }else if(id==='subida')objetivo.set(0,.81,-.335)
 else if(id==='caida')objetivo.set(0,.74,.12)
 else if(id==='dormir')objetivo.set(-.01,1.177,.069)
 else if(id==='retrato')objetivo.set(0,1.245,.043)
 else if(salto)objetivo.set(0,(salto.arco.altura+.43)*.587,0)
 else{
  const alto=alimento?.20:pasando?.254:baja(id)?.127:sentada(id)?.225:.269
  objetivo.set(0,alto,alimento||mostrarLana?.083:pasando||modo==='perfil'?-.063:.028)
  if(estrecho&&sentada(id))objetivo.y+=.041
 }
}
function actualizarCamara(dt){
 meta()
 const seguir=modo==='patas'||(salto||especial())&&modo==='foco'?1:1-Math.exp(-dt*(modo==='foco'?14:8))
 desplazamiento.subVectors(objetivo,controles.target).multiplyScalar(seguir)
 cam.position.add(desplazamiento)
 controles.target.add(desplazamiento)
 if(movimientoCamara){
  const anim=movimientoCamara
  anim.t=Math.min(1,anim.t+dt*2.7)
  const t=anim.t*anim.t*(3-2*anim.t)
  const {desde,hasta}=anim,valor=k=>T.MathUtils.lerp(desde[k],hasta[k],t)
  cam.position.setFromSphericalCoords(valor('radius'),valor('phi'),valor('theta')).add(controles.target)
  if(anim.t===1)movimientoCamara=null
 }
 controles.update()
 if(desplazamiento.lengthSq()>1e-10||movimientoCamara)necesitaPintar=true
}
function cambiar(k,inicial=false){
 const previo=id,habiaSalto=!!salto,eraPaseo=pasando,antesComia=alimento,antesJugaba=mostrarLana
 id=k==='bajar'?'caida':k==='subir'?'subida':k;cuadro=0
 if(especial()||especiales[previo]){
  rig.reiniciar();modo=id==='retrato'?'foco':'reset'
  $('ritmo').value=id==='caida'||id==='subida'?'.25':'1'
  raton.hasta=0;anterior=performance.now();atenuar=1;canvas.style.opacity=1
 }
 // Cuatro muestras por cuadro de 60 Hz. Incluso a 0,1× se muestran
 // 24 posturas distintas cada segundo durante el despegue.
 hz=id==='subida'?240:60
 opcionesEspeciales()
 pasando=!!acciones[id]?.[1].vel
 alimento=['beber','comer','olerPlato'].includes(id)
 mostrarLana=['acecho','toque','jugar'].includes(id)
 plato.grupo.visible=alimento
 plato.grupo.position.set(id==='beber'?-.095:.095,0,.29)
 ovillo.grupo.visible=mostrarLana
 ovillo.reiniciar({x:-.05,z:.285})
 salto=null
 meson.visible=!!especial()
 maceta.visible=id!=='retrato'
 maceta.position.set(id==='dormir'?-.26:.16,0,id==='dormir'?-.85:-.52)
 maceta.scale.setScalar(id==='dormir'?.71:.8)
 meson.position.set(0,1.04,id==='subida'?.34:id==='caida'?-.34:0)
 meson.rotation.y=id==='subida'?Math.PI:0
 if(id==='subida')salto={inicio:origen,fin:destino,arco:subida}
 if(id==='caida')salto={inicio,fin,arco:caida}
 if(id==='cruzar'){
  const inicio={x:0,z:-.61,y:altoInicio}
  const fin={x:0,z:.61,y:altoFinal}
  salto={inicio,fin,arco:vuelo(inicio,fin)}
 }
 for(let j=0;j<2;j++){
  const soporte=salto&&!especial()&&(j?salto.fin:salto.inicio)
  bases[j].visible=!!soporte?.y
  if(soporte)bases[j].position.set(0,soporte.y,soporte.z)
 }
 total=Math.round(hz*(especial()?especial().duracion:salto?salto.arco.duracion+2.25:duraciones[id]||4))
 $('tiempo').max=total
 $('estado').textContent=especial()?.titulo||acciones[k][0]
 $('familia').textContent=especial()?'Invernadero':familia(k)+'  ·  '+num(ids.indexOf(k)+1)
 $('apoyos').hidden=!pasando&&id!=='caida'&&id!=='subida'
 $('pista').classList.toggle('marcha',pasando)
 senalar()
 if(!(especial()||especiales[previo])&&(inicial||habiaSalto!==!!salto||eraPaseo!==pasando||antesComia!==alimento||salto||
   aseo(id)||aseo(previo)||antesJugaba!==mostrarLana||baja(id)!==baja(previo)||
   sentada(id)!==sentada(previo)||id==='siesta'||previo==='siesta')){
  orientar(modo,inicial)
 }
 if(!especial()&&!inicial&&previo!==id&&(habiaSalto||salto))atenuar=0
 fotogramas.length=0
 paso(0,inicial||!!especial()||!!especiales[previo]||habiaSalto||!!salto)
 if(especial()||especiales[previo])orientar(modo,true)
 actualizarTiempo()
}
function paso(dt,inmediato=false){
 const ctx={emocion:$('emocion').value,inmediato}
 const p=rig.gato.position
 const s=cuadro/hz
 let accion=id
 p.set(0,.001,0)
 if(id==='caida'||id==='subida'){
  const q=salto.arco.paso(Math.max(0,s-(id==='subida'?espera:.31)))
  ctx.ascenso=q.ascenso
  p.copy(q.pos);p.y+=.002
  ctx.vel=q.vel;ctx.descenso=q.descenso;ctx.canto=q.canto
  ctx.salto={aire:0,carga:0,golpe:0,fase:0}
  accion=q.id;etapa='1,04 m   ·   '+q.etapa
 }else if(id==='dormir'){
  p.y=1.042
  accion=s<2.39?'siesta':s<4.86?'vistazo':s<6.68?'mimo':'siesta'
  ctx.yaw=-.56+.225*Math.sin(s*3);ctx.alto=.19
  if(ctx.emocion==='calma')ctx.emocion=accion==='mimo'?'mimosa':accion==='vistazo'?'curiosa':'cansada'
  etapa=s<2.39?'Duerme':s<4.86?'Te mira':s<6.68?'Se deja acariciar':'Vuelve a dormir'
 }else if(id==='retrato'){
  p.y=1.042
  const guiada=performance.now()<raton.hasta&&!pausa
  accion=s>2.4&&s<4.65?'olerAire':s>5.1&&s<6.6?'lenta':'sentada'
  ctx.yaw=guiada?raton.x:.215+.168*Math.sin(s*1.57)
  ctx.alto=guiada?raton.y:.057+.053*Math.sin(s*2.34)
  etapa=guiada?'Sigue tu mirada':accion==='olerAire'?'Olfatea el aire':accion==='lenta'?'Parpadeo lento':'Observa la tienda'
 }else if(salto){
  const {arco,inicio,fin}=salto
  const t=cuadro/hz-1.05,f=clamp(t/arco.duracion),rec=t-arco.duracion
  const pos=arco.pos(t);p.set(0,pos.y+.001,pos.z)
  ctx.salto={
   recepcion:rec,altura:Math.max(0,inicio.y-fin.y),fase:f,
   carga:clamp((t+.36)/.21)*clamp(-t/.15),aire:clamp(f*8)*clamp((1-f)*9),
   golpe:rec>0?Math.sin(Math.PI*clamp(rec/.26)):0
  }
 }
 pose=rig.paso(dt,accion,ctx)
 mano.visible=id==='dormir'&&accion==='mimo'
 if(mano.visible){
  const t=s-4.86,u=clamp(t/.44)*clamp((1.82-t)/.42)
  mano.rotation.y=.61
  mano.position.copy(pose.cabeza).multiplyScalar(.01).add(p)
  mano.position.y+=.095+.26*(1-u)
  mano.position.z+=.036*Math.cos(t*6.2)+.19*(1-u)
  mano.position.x+=.32*(1-u)
 }
 const estado=rig.guardar()
 const v=estado.canales.vel||0
 marcas.avance.value=(marcas.avance.value+dt*v)%1
 marcas.marcha.value=pasando?1:0
 sombra.visible=!salto||id==='subida'&&(s<espera+subida.despegue||s>espera+subida.contacto)
 sombra.position.set(p.x,id==='subida'?p.y-.0017:especial()?1.04035:.0003,p.z)
 if(mostrarLana){
  const f=pose.pies[0]
  // Recorrido de la pelota durante el contacto en esta vista de estudio.
  const toque=id==='acecho'?0:clamp((f.z-20.2)/5)*clamp((14-f.y)/5)
  ovillo.grupo.position.z=.285+.038*toque
  ovillo.grupo.rotation.x=.76*toque
 }
 pose.pies.forEach((pie,i)=>{
  const pos=marcas.patas.value[i]
  pos.copy(pie).multiplyScalar(.01)
  pos.y=Math.max(0,pos.y-.016)
 })
 fotogramas[cuadro]={estado,avance:marcas.avance.value}
 renderer.shadowMap.needsUpdate=true
 necesitaPintar=true
}
function actualizarTiempo(){
 const f=cuadro/total
 if(pausa)$('fps').textContent='Cuadro '+cuadro
 $('tiempo').value=cuadro
 $('tiempo').style.setProperty('--porcentaje',f*100+'%')
 $('contador').value=(cuadro/hz).toFixed(hz>60?3:2).replace('.',',')+' s'
 $('tiempo').setAttribute('aria-valuetext','Cuadro '+cuadro+' de '+total)
 $('contador').title='Cuadro '+cuadro+' de '+total
 if(especial()){
  const ms=Math.round(1000*(cuadro/hz-espera-subida.despegue))
  const rotulo=id==='subida'&&modo==='patas'&&Math.abs(ms)<=230?
   (ms<0?(-ms)+' ms para despegar':ms+' ms desde el despegue'):etapa
  if($('familia').textContent!==rotulo)$('familia').textContent=rotulo
  for(const b of $('opciones').children)b.setAttribute('aria-pressed',pausa&&cuadro===Number(b.dataset.cuadro))
 }
 if(pasando||id==='caida'||id==='subida')pose.apoyos.forEach((apoyo,i)=>$('apoyos').children[i].classList.toggle('apoyo',apoyo))
}
function buscar(fotograma){
 const fin=Math.round(clamp(fotograma,0,total))
 if(id==='retrato'){raton.hasta=0;fotogramas.length=0}
 // Recuperar los filtros de cola, mirada y mezcla del bucle en curso.
 // Rebobinar un cuadro conserva la misma fase de paso y los mismos apoyos.
 acumulado=0
 cuadro=Math.min(fin,fotogramas.length-1)
 const clave=fotogramas[cuadro]
 if(clave){
  rig.restaurar(clave.estado)
  marcas.avance.value=clave.avance
  paso(0)
 }else{
  rig.reiniciar()
  marcas.avance.value=cuadro=0
  paso(0,true)
 }
 for(;cuadro<fin;){cuadro++;paso(1/hz)}
 atenuar=1
 actualizarTiempo()
}
function reproducir(on){
 pausa=!on
 $('pausa').querySelector('use').setAttribute('href',pausa?'#sigue':'#pausar')
 $('pausa').title=pausa?'Reanudar (espacio)':'Pausar (espacio)'
 $('pausa').setAttribute('aria-label',pausa?'Reanudar':'Pausar')
 if(pausa){
  atenuar=1;canvas.style.opacity=1
  $('fps').textContent='Cuadro '+cuadro
 }else $('fps').textContent='Reproduciendo'
 lapso=cuenta=0
 ajustarResolucion()
 acumulado=0
 anterior=performance.now()
}
function secuencia(on){
 auto=on
 $('auto').setAttribute('aria-pressed',auto)
 if(on)reproducir(true)
}
function avanzar(){
 if(cuadro===total){
  if(auto){
   const disponibles=especial()?Object.keys(especiales):movimientos().filter(k=>k!=='bajar'&&k!=='subir')
   cambiar(disponibles[(disponibles.indexOf(id)+1)%disponibles.length])
  }else{
   cuadro=0
   fotogramas.length=0
   if(especial())rig.reiniciar()
   paso(0,!!especial())
   if(salto)atenuar=0
  }
 }
 cuadro++
 paso(1/hz)
}
function desplazar(n){
 reproducir(false)
 if(n<0)buscar(cuadro>0?cuadro-1:total)
 else{avanzar();actualizarTiempo()}
}
$('pausa').onclick=()=>reproducir(pausa)
$('ritmo').onchange=()=>{lapso=cuenta=0;ajustarResolucion()}
$('retomar').onclick=()=>buscar(0)
$('atras').onclick=()=>desplazar(-1)
$('adelante').onclick=()=>desplazar(1)
$('tiempo').oninput=()=>{reproducir(false);buscar(Number($('tiempo').value))}
$('emocion').onchange=()=>{
 if(pausa){
  const inicio=fotogramas[0],fin=cuadro
  fotogramas.length=0
  if(inicio){
   rig.restaurar(inicio.estado)
   marcas.avance.value=inicio.avance
   cuadro=0
   paso(0,true)
  }
  buscar(fin)
 }
 necesitaPintar=true
}
$('auto').onclick=()=>secuencia(!auto)
$('filtro').onchange=()=>{
 const disponibles=movimientos()
 lista()
 if(!disponibles.includes(id)){cambiar(disponibles[0]);reproducir(true)}
}
$('impulso').onclick=()=>{
 const acercar=modo!=='patas'
 secuencia(false);reproducir(false)
 $('ritmo').value=acercar?'.1':'.25'
 if(acercar&&(cuadro/hz<espera+.35||cuadro/hz>espera+subida.despegue+.12)){
  buscar(Math.round(especiales.subida.hitos[0][1]*hz))
 }
 orientar(acercar?'patas':'reset',true);actualizarTiempo()
}
for(const boton of document.querySelectorAll('nav button'))boton.onclick=()=>{
 if(modo==='patas')$('ritmo').value='.25'
 orientar(boton.id);actualizarTiempo()
}
controles.addEventListener('start',()=>{movimientoCamara=null})
controles.addEventListener('change',()=>{necesitaPintar=true})
window.addEventListener('keydown',e=>{
 if(e.target.closest('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();reproducir(pausa)}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
  e.preventDefault();desplazar(e.code==='ArrowLeft'?-1:1)
 }
})
function ajustarResolucion(){
 const pixeles=canvas.clientWidth*canvas.clientHeight
 const limite=Math.sqrt(2150000/Math.max(pixeles,1))
 const ratio=Math.min(devicePixelRatio,limite,pausa||Number($('ritmo').value)<1?1.65:proporcion)
 if(renderer.getPixelRatio()===ratio)return
 renderer.setPixelRatio(ratio)
 necesitaPintar=true
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!(w&&h))return
 ajustarResolucion()
 renderer.setSize(w,h,false)
 cam.aspect=w/h
 estrecho=cam.aspect<1.32||w<640
 cam.updateProjectionMatrix()
 orientar(modo,true)
 senalar()
}
const rez=new ResizeObserver(resize)
rez.observe($('escena'))
document.addEventListener('visibilitychange',()=>{anterior=performance.now();acumulado=lapso=cuenta=0})
lista()
cambiar(id,true)
resize()
function frame(now){
 requestAnimationFrame(frame)
 const real=Math.max(0,(now-anterior)/1000),dt=Math.min(.3,real);anterior=now
 if(document.hidden)return
 if(!pausa){
  lapso+=real
  acumulado+=Math.min(dt,.14)*Number($('ritmo').value)*hz
  if(acumulado>=1){
   while(acumulado>=1){avanzar();acumulado--}
   actualizarTiempo()
  }
  atenuar=clamp(atenuar+dt*5)
  const fade=salto?clamp((total-cuadro)/(hz*.215)):1
  canvas.style.opacity=Math.min(atenuar,fade)
 }
 actualizarCamara(dt)
 if(necesitaPintar){
  renderer.render(scene,cam)
  if(modo==='patas')dibujarArticulaciones($('anatomia'),rig,pies,cam)
  if(!pausa)cuenta++
  necesitaPintar=false
 }
 if(lapso>=1.5){
  const fps=cuenta/lapso
  $('fps').textContent=Math.round(fps)+' FPS'
  if(Number($('ritmo').value)>=1){
   if(fps<32)proporcion=Math.max(.86,proporcion-.24)
   else if(fps>52)proporcion=Math.min(1.65,proporcion+.08)
  }
  ajustarResolucion()
  cuenta=lapso=0
 }
}
requestAnimationFrame(frame)
