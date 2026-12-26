import {situarMarcas} from './marcas.js'
import * as T from 'three'
import {catalogo,porClave} from '../vivero/catalogo.js'
import {adelantar} from '../vivero/motor.js'
import {copa,podarRama} from './motor.js'
import {perfil,dia,opciones,prever,estresPoda,estresFuerte} from './formacion.js'
import {limpiar,v,azar} from '../estudio/malla.js'
import {torno,cil,aro,tierra,soldar} from '../estudio/taller.js'
import {tijeras} from './tijeras.js'

const $=id=>document.getElementById(id)
const icono=id=>'<svg><use href="#'+id+'"/></svg>'
const fijo=x=>x.toLocaleString('es-CL',{maximumFractionDigits:1})
const fecha=t=>'Día '+fijo(t)
const planes=[
 {nombre:'Redondeada',texto:'Despunta el ápice y después las dos guías nuevas. Los siguientes cortes se reparten entre los costados para llenar la copa.',
  cortes:[[0,'a',2],[1.5,'al',1],[1.5,'ar',1],[3,'r1',2],[3,'r2',2],[4.5,'r3',2],[4.5,'r4',2]]},
 {nombre:'Copa baja',texto:'Recorta el eje principal más abajo. Cuando brote, despunta sus dos hijos y deja que las ramas inferiores se extiendan.',
  cortes:[[0,'a',1],[1.5,'al',1],[1.5,'ar',1],[3,'all',1],[3,'arr',1]]},
 {nombre:'Abanico',texto:'Ralea dos ramas y dirige los siguientes despuntes a los lados libres. Gira la maceta para ver el espacio entre ramas.',
  cortes:[[0,'r1',0],[1,'r5',0],[2,'a',1],[3.5,'r2',2],[3.5,'r4',2],[5,'al',2],[5,'ar',2]]},
 {nombre:'Sobrepoda',texto:'Varios cortes seguidos agotan la reserva. Observa el estrés y compara el tiempo que tardan en abrirse los brotes.',
  cortes:[[0,'a',2],[0,'r1',1],[0,'r2',1],[0,'r3',1],[0,'r4',1],[0,'r5',0],[0,'r6',1]]}
]
let especie,actual,seleccion,nivel=2,lista=[],indice=0,libre=false,comparar=true
let manual=[],historial=[],t=4.5,tiempoManual=0,fin=6,enCurso=false,ultimo,animacion,cuadro
const semilla=948
function ejemplar(){
 return {clave:especie.clave,lugar:'mesa',id:1,edad:5.86,manual:true,semillaVisual:semilla,
  agua:especie.humedad[1]-4,revisada:true,salud:100,variante:0,factorCuidados:1,factorLuz:1}
}
// El estudio usa la misma acción validada y los mismos pasos del vivero.
// Las condiciones se mantienen favorables para aislar la respuesta a la poda.
function cultivar(s,dias){
 for(let r=dias*dia;r>1e-7;r-=240){
  s.plantas.mesa.agua=especie.humedad[1]-4
  adelantar(s,Math.min(r,240))
 }
}
function simular(registro,hasta){
 const p=ejemplar(),s={segundos:0,plantas:{mesa:p}}
 let anterior=0
 for(const z of registro){
  if(z.t>hasta+.00001)break
  cultivar(s,z.t-anterior);anterior=z.t
  const res=podarRama(s,{id:1,lugar:'mesa',rama:z.id,nudo:z.n})
  if(res.error)throw Error(res.error)
 }
 cultivar(s,hasta-anterior)
 return p
}
function ejemplo(){
 const cortes=[]
 for(const [hora,id,n] of planes[indice].cortes){
  const p=simular(cortes,hora)
  const z=opciones(p,especie).find(z=>z.id===id&&z.n===n)
  if(z)cortes.push({...z,t:hora})
 }
 return cortes
}
function miniatura(i){
 const perfil=[
  'M10 36Q3 20 19 17Q24 3 39 8Q54 3 59 15Q76 18 69 35Q65 46 46 42H30Q15 45 10 36Z',
  'M4 37Q1 25 17 25Q29 15 39 21Q55 13 62 24Q76 25 76 37Q68 46 44 42H31Q12 47 4 37Z',
  'M9 18Q1 6 18 6L36 26L49 17Q49 5 67 6Q82 10 68 23L53 39Q37 47 26 38Z',
  'M16 35Q8 28 19 23L32 34L43 31L58 23Q71 20 66 33L54 41Q28 47 16 35Z'
 ][i]
 const color=i===3?'#b35633':'#466f46',h=i===1?29:i===3?24:16
 return '<svg viewBox="0 0 80 60"><path d="'+perfil+'" fill="'+(i===3?'#f2dcc8':'#d7e5c7')+'" stroke="'+color+'"/><path d="M40 54V'+h+'M40 42L19 '+(i===2?12:h+5)+'M40 42L61 '+(i===2?12:h+5)+'M30 33v-7m20 7v-7M32 54h16" stroke="'+color+'"/><path d="M20 '+(h+3)+'l-4 3m44-3 4 3M37 '+h+'h6" stroke="#bb603c" stroke-width="2.3"/></svg>'
}
for(const [i,x] of planes.entries()){
 const b=document.createElement('button')
 b.innerHTML=miniatura(i)+x.nombre
 b.onclick=()=>{indice=i;elegir(false)}
 $('formas').append(b)
}
for(const e of catalogo.filter(perfil).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')))$('especie').add(new Option(e.nombre,e.clave))
$('especie').value='F038'

const contenedor=$('render'),canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
const mundo=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,22)
const luz=new T.DirectionalLight(0xffefd5,2.25),borde=new T.DirectionalLight(0xfff7da,1.20)
luz.position.set(-3.1,6,3.1);borde.position.set(2.4,2,-3)
luz.castShadow=true
Object.assign(luz.shadow.camera,{left:-2.25,right:2.25,top:1.65,bottom:-1.65,near:.2,far:14})
luz.shadow.mapSize.set(2048,2048);luz.shadow.normalBias=.002;luz.shadow.bias=-.00023
mundo.add(luz,borde,new T.HemisphereLight(0xfffdf6,0xd2c2aa,1.92))
const suelo=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({color:0x534c36,opacity:.143}))
suelo.rotation.x=-Math.PI/2;suelo.receiveShadow=true;mundo.add(suelo)
function textura(){
 const lienzo=document.createElement('canvas')
 lienzo.width=lienzo.height=128
 const ctx=lienzo.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#281e0eaa');grad.addColorStop(.54,'#42332060');grad.addColorStop(1,'#4e493000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(lienzo)
}
const sombra=textura()
function maceta(){
 const g=new T.Group(),material=new T.MeshStandardMaterial({color:0xb76a49,roughness:1,vertexColors:true})
 const pot=torno(g,material,[[0,0],[.713,0],[.753,.022],[.77,.061],[.946,.973],[.988,.98],[1.012,1.011],[1.022,1.19],[1.002,1.216],[.93,1.216],[.91,1.171],[.9,1.062],[0,1.062]],96)
 const a=pot.geometry.attributes.position,c=[]
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
  const k=(.89+.09*y+.035*azar(875,i)+.028*Math.sin(x*28+z*5))*(y>.9&&y<.98?.73:1)
  c.push(k,k,k)
 }
 pot.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
 aro(g,0xcc8864,0,1.18,0,1.02,.012)
 aro(g,0x8d492f,0,.97,0,.953,.014)
 aro(g,0xd59569,0,.91,0,.935,.007)
 cil(g,0x543523,0,1.092,0,.905,.09)
 tierra(g,.90,1.127,{humedad01:.72,semillaVisual:semilla,lod:0})
 soldar(g)
 g.scale.setScalar(.229)
 const base=new T.Mesh(new T.PlaneGeometry(.69,.56),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false}))
 base.rotation.x=-Math.PI/2;base.position.y=.002
 const grupo=new T.Group()
 grupo.add(g,base);mundo.add(grupo)
 return grupo
}
const plantas=[maceta(),maceta()]
const tijera=tijeras(),escenaMano=new T.Scene()
const proyector=new T.PerspectiveCamera(42,1,.005,4),solMano=new T.DirectionalLight(0xffedd2,2.3)
solMano.position.set(-2,4,3);escenaMano.add(solMano,new T.HemisphereLight(0xffffff,0xb1a18d,1.9),tijera)
let escala=1,giro=.45,elevacion=.21,zoom=1,separacion=.74,w=1,h=1,testigoClave='',clavePlanta=''
function mostrarPlanta(i,p){
 const grupo=plantas[i]
 if(grupo.planta){grupo.remove(grupo.planta);limpiar(grupo.planta)}
 const planta=copa(p,true)
 // Medir antes de heredar la rotación del visor.
 const caja=new T.Box3().setFromObject(planta,true)
 grupo.add(planta)
 grupo.planta=planta
 const tam=caja.getSize(v())
 const alto=caja.max.y
 planta.scale.setScalar(escala)
 planta.position.y=.254
 grupo.medidas={alto,ancho:Math.max(tam.x,tam.z)}
 const texto=fijo(100*alto)+' cm alto · '+fijo(100*grupo.medidas.ancho)+' cm ancho'
 $(i?'resultado':'testigo').querySelector('span').textContent=texto
}
function colocar(){
 w=contenedor.clientWidth;h=contenedor.clientHeight
 renderer.setSize(w,h,false)
 const ratio=w/h
 const altura=Math.max(2.06,(comparar?3.2:1.66)/ratio)/zoom
 cam.left=-altura*ratio/2;cam.right=-cam.left;cam.top=altura/2;cam.bottom=-cam.top
 cam.updateProjectionMatrix()
 cam.position.set(0,.622+5*Math.sin(elevacion),5*Math.cos(elevacion));cam.lookAt(0,.622,0)
 cam.updateMatrixWorld()
 separacion=altura*ratio*.218*zoom
 plantas[0].visible=comparar
 plantas[0].position.x=-separacion
 plantas[1].position.x=comparar?separacion:0
 $('testigo').hidden=!comparar
 $('compararBoton').setAttribute('aria-pressed',comparar)
 dibujar()
}
function dibujar(){
 for(const g of plantas)g.rotation.y=giro
 renderer.render(mundo,cam)
 if(libre)situarMarcas($('marcas'),lista,seleccion,w,h,p=>plantas[1].planta.localToWorld(p.clone()).project(cam))
 if(animacion||$('manual').hidden||!seleccion)return
 if(vistaMano)mostrarMano(proyectar(seleccion),0)
}
function proyectar(z){return plantas[1].planta.localToWorld(z.punto.clone()).project(cam)}
function mostrarMano(pos,cierre){
 proyector.aspect=w/h;proyector.updateProjectionMatrix()
 const alto=Math.tan(21*Math.PI/180)*.62
 const tam=Math.min(.85,proyector.aspect*.83)
 tijera.scale.setScalar(tam)
 tijera.rotation.set(-.13,-.23,-.47+.08*cierre)
 tijera.apretar(cierre)
 tijera.position.set(pos.x*alto*w/h,pos.y*alto,-.62)
 tijera.position.sub(v(-.049,-.002,0).applyQuaternion(tijera.quaternion).multiplyScalar(tam))
 renderer.autoClear=false;renderer.clearDepth();renderer.render(escenaMano,proyector);renderer.autoClear=true
}

let vistaMano=false
function controles(){
 const nudos=plantas[1].planta.userData.nudos
 $('marcas').replaceChildren()
 lista=[]
 if(libre){
  const ejes=new Map()
  for(const z of nudos)ejes.set(z.id,z)
  lista=[...ejes.values()]
  for(const z of lista){
   const b=document.createElement('button')
   b.ariaLabel=z.id==='a'?'Corte apical':'Rama '+(lista.indexOf(z)+1)
   b.onclick=()=>{seleccionar(z.id,nivel);vistaMano=true;dibujar()}
   z.boton=b;$('marcas').append(b)
  }
  seleccionar(seleccion?.id,nivel)
 }
}
function seleccionar(id,n){
 const nudos=plantas[1].planta.userData.nudos
 const fila=lista.find(z=>z.id===id)||lista[0]
 seleccion=fila&&(nudos.find(z=>z.id===fila.id&&z.n===n)||fila)
 nivel=seleccion?.n??2
 for(const z of lista){
  const activa=z.id===seleccion?.id
  z.boton.classList.toggle('activo',activa)
  z.boton.innerHTML=activa?icono('cortar'):''
 }
 for(const b of document.querySelectorAll('[data-n]')){
  b.disabled=!seleccion||!nudos.some(z=>z.id===seleccion.id&&z.n===+b.dataset.n)
  b.setAttribute('aria-pressed',nivel===+b.dataset.n)
 }
 $('corte').disabled=!seleccion
 $('prev').disabled=$('next').disabled=lista.length<2
 $('undo').disabled=!manual.length
 $('eje').textContent=seleccion?(fila.id==='a'?'Ápice principal':fila.orden?'Brote lateral':'Rama lateral')+' · '+(lista.indexOf(fila)+1)+' / '+lista.length:'En recuperación'
 if(!seleccion){$('instruccion').textContent='Avanza el tiempo para que se desarrollen los brotes.';return}
 const riesgo=prever(actual,seleccion.coste)
 $('corte').querySelector('span').textContent=seleccion.nombre
 $('instruccion').textContent=(nivel===0?'Retira la rama completa.':riesgo>=estresFuerte?'Sólo brotará una yema. Espera para conservar las dos.':nivel===1?'Deja menos altura y activa dos yemas.':'Conserva más follaje y activa dos yemas.')+(riesgo?' El estrés subirá a '+riesgo+' %.':'')
}
function registro(){
 const n=historial.filter(z=>z.t<=t+.0001).length
 $('resumen').textContent=n+(n===1?' corte':' cortes')
 $('registro').replaceChildren();$('hitos').replaceChildren()
 if(!historial.length)$('registro').textContent='Elige un punto en la planta para comenzar.'
 const grupos=new Map()
 for(const z of historial){
  if(!grupos.has(z.t))grupos.set(z.t,[])
  grupos.get(z.t).push(z)
 }
 for(const [tiempo,grupo] of grupos){
  const li=document.createElement('li')
  let texto=grupo.length===1?grupo[0].nombre:grupo.every(z=>z.nombre===grupo[0].nombre)?grupo.length+' '+['raleos','rebajes laterales','despuntes laterales'][grupo[0].n]:grupo.length+' cortes seguidos'
  li.innerHTML='<b>'+fecha(tiempo)+'</b>'+texto+icono('cortar')
  if(tiempo>t+.0001)li.className='pendiente'
  $('registro').append(li)
  const hit=document.createElement('span')
  hit.style.left=tiempo/fin*100+'%';$('hitos').append(hit)
 }
}
function actualizar(){
 if(libre)tiempoManual=t
 actual=simular(historial,t)
 const control=simular([],t)
 const clave=especie.clave+control.edad
 if(clave!==testigoClave){mostrarPlanta(0,control);testigoClave=clave}
 const f=actual.formacion
 const estres=Math.round(estresPoda(actual)),color=estres>40?'#b84628':estres?'#a66b0e':'#346a41'
 const firma=[especie.clave,actual.edad,f?.reloj,f?.total,estres>=estresFuerte].join('/')
 if(firma!==clavePlanta){
  mostrarPlanta(1,actual)
  clavePlanta=firma
  controles()
 }else if(libre)seleccionar(seleccion?.id,nivel)
 $('fecha').textContent=fecha(t)
 $('dia').value=t;$('dia').style.setProperty('--t',t/fin*100+'%')
 $('avance').disabled=!libre&&t>=fin
 $('resultado').querySelector('b').textContent=libre?'Tu planta':planes[indice].nombre
 $('estres').textContent=estres+' %';$('estres').style.color=color
 const relleno=document.querySelector('.pista div')
 relleno.style.width=estres+'%';relleno.style.background=color
 const {visibles,total}=plantas[1].planta.userData.brotesPoda
 const estado=estres?'Deja descansar la planta. El estrés frena el crecimiento.':!f?'La planta está lista para su primer corte.':
  (f.reloj<f.fin?'En crecimiento. ':'Recuperada. ')+(total?visibles+' de '+total+' brotes nuevos visibles.':'Las ramas restantes ganan espacio.')
 $('estado').textContent=estado
 registro();dibujar()
}
function periodo(n){
 fin=n;$('dia').max=fin
 $('dias').replaceChildren()
 for(let j=0;j<=6;j++){
  const s=document.createElement('span')
  s.textContent=fijo(j*fin/6)
  $('dias').append(s)
 }
}
function elegir(modo){
 parar();libre=modo;seleccion=null;nivel=2;vistaMano=false
 cancelAnimationFrame(animacion);animacion=null;clavePlanta=''
 $('ejemplo').hidden=libre;$('manual').hidden=!libre
 $('ejemplos').setAttribute('aria-pressed',!libre);$('libre').setAttribute('aria-pressed',libre)
 for(const [i,b] of [...$('formas').children].entries())b.setAttribute('aria-pressed',i===indice)
 $('descripcion').textContent=planes[indice].texto
 historial=libre?manual:ejemplo()
 t=libre?tiempoManual:indice===3?.15:6
 periodo(libre?6*Math.ceil((t+.001)/6):6)
 comparar=!libre
 zoom=1;giro=.45;elevacion=.21
 actualizar();colocar()
}
function cambiar(){
 especie=porClave.get($('especie').value)
 const planta=copa({...ejemplar(),edad:7},true)
 const caja=new T.Box3().setFromObject(planta,true),medida=caja.getSize(v())
 escala=Math.min(1.04/caja.max.y,1.075/Math.max(medida.x,medida.z))
 limpiar(planta)
 $('latin').textContent=especie.latin||especie.taxon||especie.formas[0]
 $('especie').style.width=Math.min(27,especie.nombre.length*.88+2.5)+'ch'
 manual=[];tiempoManual=0
 elegir(libre)
}

function parar(){
 enCurso=false;ultimo=null
 $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8Z"/></svg>'
 $('play').ariaLabel='Reproducir crecimiento'
 cancelAnimationFrame(cuadro)
}
function reproducir(ahora){
 if(!enCurso)return
 if(ultimo==null)ultimo=ahora
 const delta=ahora-ultimo
 if(delta>=95){
  t=Math.min(fin,t+Math.min(.16,delta/1450))
  ultimo=ahora;actualizar()
  if(t>=fin)return parar()
 }
 cuadro=requestAnimationFrame(reproducir)
}
$('play').onclick=()=>{
 if(enCurso)return parar()
 if(t>=fin)t=0
 vistaMano=false;enCurso=true
 $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'
 $('play').ariaLabel='Pausar crecimiento'
 actualizar();cuadro=requestAnimationFrame(reproducir)
}
$('avance').onclick=()=>{
 parar()
 if(t+1>fin&&libre)periodo(fin+6)
 t=Math.min(fin,t+1);vistaMano=false;actualizar()
}
$('dia').oninput=()=>{
 parar();vistaMano=false;t=+$('dia').value
 cuadro=requestAnimationFrame(actualizar)
}
$('ejemplos').onclick=()=>elegir(false)
$('libre').onclick=()=>elegir(true)
$('reset').onclick=()=>{manual=[];tiempoManual=0;elegir(true)}
$('undo').onclick=()=>{
 parar()
 const z=manual.pop()
 if(!z)return
 t=z.t;seleccion=null;vistaMano=false;clavePlanta='';actualizar()
}
$('corte').onclick=()=>{
 if(!seleccion||animacion)return
 parar()
 const {id,n,nombre}=seleccion,origen=proyectar(seleccion)
 const nuevo={id,n,nombre,t}
 manual=manual.filter(z=>z.t<=t+.00001)
 manual.push(nuevo);historial=manual;clavePlanta=''
 if(t>=fin-.1)periodo(fin+6)
 const inicio=performance.now()
 let aplicado=false
 function gesto(ahora){
  const fr=Math.min(1,(ahora-inicio)/680)
  if(!aplicado&&fr>.31){
   aplicado=true;seleccion=null;vistaMano=false;nivel=2;actualizar()
  }
  dibujar()
  if(fr===1){animacion=null;return}
  const u=Math.sin(Math.PI*Math.min(1,fr/.68))**2
  const salida=T.MathUtils.smoothstep(fr,.46,1)
  mostrarMano(origen.clone().lerp(v(1.12,-1.3,0),salida),u)
  animacion=requestAnimationFrame(gesto)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)gesto(inicio+680)
 else animacion=requestAnimationFrame(gesto)
}
for(const [id,paso] of [['prev',-1],['next',1]])$(id).onclick=()=>{
 const i=lista.findIndex(z=>z.id===seleccion?.id)
 if(!lista.length)return
 seleccionar(lista[(i+paso+lista.length)%lista.length].id,nivel);vistaMano=true;dibujar()
}
for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>{seleccionar(seleccion.id,+b.dataset.n);vistaMano=true;dibujar()}
$('compararBoton').onclick=()=>{comparar=!comparar;colocar()}
$('camara').onclick=()=>{zoom=1;giro=.45;elevacion=.21;vistaMano=false;colocar()}
$('especie').onchange=cambiar
$('ayuda').onclick=()=>{parar();$('ayuda').blur();document.querySelector('dialog').showModal()}
$('cerrar').onclick=()=>document.querySelector('dialog').close()
function acercar(k){zoom=T.MathUtils.clamp(zoom*k,.63,2.95);colocar()}
$('mas').onclick=()=>acercar(1.16)
$('menos').onclick=()=>acercar(1/1.16)
canvas.onwheel=e=>{e.preventDefault();acercar(Math.exp(-e.deltaY*.001))}
const dedos=new Map()
function distancia(){
 const [a,b]=dedos.values()
 return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);dedos.set(e.pointerId,e);vistaMano=false;dibujar()}
canvas.onpointermove=e=>{
 const a=dedos.get(e.pointerId)
 if(!a)return
 const antes=dedos.size===2&&distancia()
 dedos.set(e.pointerId,e)
 if(antes)return acercar(distancia()/antes)
 giro+=(e.clientX-a.clientX)*.009
 elevacion=T.MathUtils.clamp(elevacion+(e.clientY-a.clientY)*.005,.035,1.48)
 dibujar()
}
canvas.onpointerup=canvas.onpointercancel=e=>dedos.delete(e.pointerId)
new ResizeObserver(colocar).observe(contenedor)
cambiar()
