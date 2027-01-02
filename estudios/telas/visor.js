import * as T from 'three'
import {crearPrenda,tejidos,patrones,referencias} from '../../src/personas/textil/index.js'
import {modeloDePrueba} from './modelos.js'

const $=id=>document.getElementById(id)
const iconos={menos:'M4 12H20',mas:'M4 12H20M12 4V20',centro:'M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
 malla:'M3 3H21V21H3ZM3 9H21M3 15H21M9 3V21M15 3V21',pausa:'M7 5V19M17 5V19',seguir:'M6 4L19 12L6 20Z',
 volver:'M3 4V10H9M3 10A9 9 0 1 1 4 17',cerrar:'M5 5L19 19M5 19L19 5',alto:'M5 5H19V19H5Z',
 libro:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'}
const icono=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+iconos[k]+'"/></svg>'
for(const el of document.querySelectorAll('[data-icon]')){
 el.insertAdjacentHTML('afterbegin',icono(el.dataset.icon))
 if(el.title)el.setAttribute('aria-label',el.title)
}
const zonas=['superior','inferior'],prendas={},opciones={}
for(const [id,p] of Object.entries(patrones))$(p.zona).add(new Option(p.nombre,id))
for(const [id,t] of Object.entries(tejidos))$('tejido').add(new Option(t.nombre,id))
let timer
function avisar(texto){
 clearTimeout(timer)
 $('aviso').textContent=texto;$('aviso').hidden=false
 timer=setTimeout(()=>$('aviso').hidden=true,3400)
}
const canvas=$('vista'),pieVista=document.querySelector('.pieVista')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
catch(e){$('aviso').hidden=false;$('aviso').textContent='Este visor necesita WebGL 2. Ábrelo en Chrome o Edge con aceleración gráfica.';throw e}
const escena=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,25)
const sol=new T.DirectionalLight(0xfff5e5,2.12),borde=new T.DirectionalLight(0xffeacd,2.5)
sol.position.set(-3,4,4);borde.position.set(2,3,-3)
escena.add(sol,borde,new T.HemisphereLight(0xfffef9,0xe1d5c9,1.58))
const sombra=new T.Mesh(new T.PlaneGeometry(2,1.22),new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv-0.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){float r=dot(v,v);gl_FragColor=vec4(.16,.23,.15,.22*exp(-28.*r)+.27*exp(-145.*r));}'
}))
sombra.rotation.x=-Math.PI/2;escena.add(sombra)
let modelo,base=0,zona='superior',modo='marcha',t=0,pose,pausa=false,frenado=false,lento=false,malla=false
let angulo=.32,inclinacion=.095,zoom=1,alto=1.75,pan=0,anchoVista=0,altoVista=0
const numero=(n,d=2)=>n.toFixed(d).replace('.',',')
function camara(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(w!==anchoVista||h!==altoVista){
  anchoVista=w;altoVista=h
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false)
 }
 const y=alto*(.5+pan),ancho=(modo==='t'||modo==='importada')?Math.max(2.04,alto*1.25):1.13
 const margen=pieVista.offsetHeight+34
 const top=w<520?63:51
 const mitad=Math.max((alto+.07)*h/Math.max(h-margen-top,120),ancho*h/w)/(2*zoom)
 const dy=(margen-top)*mitad/h
 cam.left=-mitad*w/h;cam.right=-cam.left;cam.top=mitad-dy;cam.bottom=-mitad-dy
 cam.position.set(5*Math.sin(angulo)*Math.cos(inclinacion),y+5*Math.sin(inclinacion),5*Math.cos(angulo)*Math.cos(inclinacion))
 cam.lookAt(0,y,0);cam.updateProjectionMatrix()
}
function centrar(){angulo=.32;inclinacion=.095;zoom=1;pan=0}
function acercar(f){zoom=T.MathUtils.clamp(zoom*f,.7,3.3)}
$('mas').onclick=()=>acercar(1.25);$('menos').onclick=()=>acercar(.8);$('centro').onclick=centrar
let arrastre
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);arrastre=[e.clientX,e.clientY]}
canvas.onlostpointercapture=()=>arrastre=null
canvas.onpointermove=e=>{
 if(!arrastre)return
 angulo-=(e.clientX-arrastre[0])*.011
 const dy=e.clientY-arrastre[1]
 if(zoom>1.2)pan=T.MathUtils.clamp(pan+dy/altoVista/zoom,-.5,.5)
 else inclinacion=T.MathUtils.clamp(inclinacion+dy*.006,-.28,.74)
 arrastre=[e.clientX,e.clientY]
}
canvas.addEventListener('wheel',e=>{e.preventDefault();acercar(Math.exp(-e.deltaY*.0012))},{passive:false})
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 if(e.key==='ArrowUp'||e.key==='ArrowDown')acercar(e.key==='ArrowUp'?1.15:1/1.15)
 else angulo+=e.key==='ArrowLeft'?.15:-.15
}
const fisica={tension:1,compresion:.7,corte:1,amortiguacion:1,holgura:2}
function telaZona(z){
 const p=patrones[$(z).value],tejido=p.tejido
 return {tejido,gramaje:tejidos[tejido].gramaje,rigidez:1,...fisica}
}
function mostrarMalla(){
 for(const z of zonas)for(const o of prendas[z].grupo.children)o.material.wireframe=malla&&z===zona
}
function vestir(z){
 const id=$(z).value
 prendas[z]?.retirar()
 prendas[z]=crearPrenda(modelo.root,id,pose,{...opciones[z],gravedad:+$('gravedad').value})
 const map=prendas[z].grupo.children[0].material.map.image
 const tela=document.querySelector('[data-zona="'+z+'"] canvas'),ctx=tela.getContext('2d')
 const tmp=document.createElement('canvas')
 tmp.width=map.width;tmp.height=map.height
 tmp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(map.data.buffer),map.width,map.height),0,0)
 const ancho=Math.min(1024,map.width)
 ctx.drawImage(tmp,ancho*.3,0,ancho*.4,map.height,0,0,110,110)
}
function lecturas(){
 const o=opciones[zona]
 for(const k of Object.keys(fisica))$('valor-'+k).textContent=k==='holgura'?numero(o[k],1)+' mm':numero(o[k])+'×'
 $('peso').textContent=o.gramaje+' g/m²';$('doblar').textContent=numero(o.rigidez)+'×'
 $('g').textContent=numero(+$('gravedad').value)+' m/s²'
 $('masa').textContent='≈ '+Math.round(1000*prendas[zona].masaKg)+' g de tela'
}
function seleccionar(z){
 zona=z
 for(const el of document.querySelectorAll('[data-zona]'))el.classList.toggle('activa',el.dataset.zona===z)
 $('editar').textContent='Tela '+z
 for(const k of ['tejido','gramaje','rigidez',...Object.keys(fisica)])$(k).value=opciones[z][k]
 const id=$(z).value,p=patrones[id]
 $('ref').textContent='Ref. '+referencias.filter(r=>r.molde===id).map(r=>String(r.id).padStart(2,'0')).join(' · ')
 $('descripcion').textContent=p.detalle;$('mirar').textContent=p.observar
 lecturas();mostrarMalla()
}
function cambiarModo(nuevo){
 modo=nuevo;t=0;frenar(false);pausar(false)
 modelo.root.rotation.y=0
 for(const b of document.querySelectorAll('[data-modo]'))b.classList.toggle('activo',b.dataset.modo===modo)
 pose=modelo.pose(modo,t)
 for(const p of Object.values(prendas))p.recolocar(pose)
}
function cargarModelo(i,datos){
 const nuevo=modeloDePrueba(i,datos)
 if(modelo){
  for(const z of zonas){prendas[z].retirar();delete prendas[z]}
  modelo.root.removeFromParent();modelo.retirar()
 }
 modelo=nuevo;base=i;alto=modelo.alto
 escena.add(modelo.root)
 for(const b of document.querySelectorAll('[data-id]'))b.classList.toggle('activo',Number(b.dataset.id)===i)
 $('importar').hidden=i!==2;$('guardada').hidden=!datos
 pose=modelo.pose('reposo',0)
 for(const z of zonas){opciones[z]??=telaZona(z);vestir(z)}
 seleccionar(zona);centrar()
 cambiarModo(datos?'importada':modo==='importada'?'marcha':modo)
}
function sustituir(z,tejido){
 // Cortar siempre con la misma postura de referencia para comparar masas.
 const animada=pose
 pose=modelo.pose('reposo',0)
 opciones[z]=telaZona(z)
 if(tejido){opciones[z].tejido=tejido;opciones[z].gramaje=tejidos[tejido].gramaje}
 vestir(z)
 modelo.pose(modo,t);pose=animada
 prendas[z].recolocar(pose);seleccionar(z)
}
for(const el of document.querySelectorAll('[data-zona]')){
 const z=el.dataset.zona
 el.onpointerdown=()=>seleccionar(z)
 $(z).onfocus=()=>seleccionar(z)
 $(z).onchange=()=>sustituir(z)
}
$('tejido').onchange=()=>sustituir(zona,$('tejido').value)
for(const k of ['gramaje','rigidez',...Object.keys(fisica)])$(k).oninput=()=>{
 opciones[zona][k]=+$(k).value
 prendas[zona].ajustar({[k]:+$(k).value})
 lecturas()
}
$('gravedad').oninput=()=>{
 for(const p of Object.values(prendas))p.ajustar({gravedad:+$('gravedad').value})
 lecturas()
}
function pausar(v){
 pausa=v
 $('pausa').innerHTML=icono(v?'seguir':'pausa')
 $('pausa').title=v?'Reanudar':'Pausar todo';$('pausa').setAttribute('aria-label',$('pausa').title)
 $('pausa').classList.toggle('activo',v)
}
function frenar(v){
 frenado=v;$('freno').setAttribute('aria-pressed',v)
 $('freno').innerHTML=icono(v?'seguir':'alto')+(v?'Seguir':'Frenar')
}
$('freno').onclick=()=>{pausar(false);frenar(!frenado);if(frenado)avisar('Cuerpo quieto · La tela sigue en movimiento')}
$('pausa').onclick=()=>pausar(!pausa)
$('lento').onclick=()=>{$('lento').setAttribute('aria-pressed',lento=!lento)}
$('malla').onclick=()=>{$('malla').setAttribute('aria-pressed',malla=!malla);mostrarMalla()}
for(const b of document.querySelectorAll('[data-modo]'))b.onclick=()=>cambiarModo(b.dataset.modo)
for(const b of document.querySelectorAll('[data-id]'))b.onclick=()=>cargarModelo(+b.dataset.id)
$('importar').onclick=()=>$('archivo').click()
$('archivo').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  if(file.size>100000)throw Error('Tamaño incorrecto')
  cargarModelo(2,JSON.parse(await file.text()))
  avisar('Medidas y postura cargadas')
 }catch{avisar('Usa un JSON v1 de Maniquí o Jardinera.')}
}
$('reset').onclick=()=>{
 if(malla)$('malla').click()
 if(lento)$('lento').click()
 $('gravedad').value='9.81'
 for(const z of zonas){$(z).selectedIndex=0;sustituir(z)}
 $('gravedad').oninput();seleccionar('superior');centrar();cambiarModo('marcha')
}
for(const r of referencias){
 const p=patrones[r.molde],art=document.createElement('article')
 art.innerHTML='<div class="etiqueta">'+String(r.id).padStart(2,'0')+' · '+p.nombre+'</div><p>'+r.nota+'</p><button>Probar · '+tejidos[r.tejido].nombre+'</button>'
 art.querySelector('button').onclick=()=>{
  $('fichas').close()
  $(p.zona).value=r.molde
  sustituir(p.zona,r.tejido)
 }
 $('lista').append(art)
}
$('abrir').onclick=()=>$('fichas').showModal()
$('cerrar').onclick=()=>$('fichas').close()
cargarModelo(0)
let reloj
function animar(ahora){
 const dt=Math.min(.05,(ahora-(reloj??ahora))/1000)*(lento?.3:1)
 reloj=ahora
 if(!pausa){
  if(!frenado){
   t+=dt
   if(modo==='giro')modelo.root.rotation.y+=dt*2.62
   if(modo==='marcha'||modo==='saludo'||(modo==='giro'&&base!==2))pose=modelo.pose(modo,t)
  }
  for(const z of zonas)prendas[z].paso(dt,pose)
 }
 camara()
 renderer.render(escena,cam)
 requestAnimationFrame(animar)
}
requestAnimationFrame(animar)
