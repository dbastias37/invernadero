import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {v,group,cyl,box,ring,batch,wood,contact,metal,standard} from '../art.js'
import {planta} from '../estudio/botanica.js'
import {porClave,comercial} from '../vivero/catalogo.js'
import {maquina} from './modelos.js'
import {redDeAgua} from '../cuidados/conduccion.js'
import {kits,nuevaRed,redDe,margen,distribuir,elegida,configurar,horario} from './motor.js'
import {campos,ajuste,hora} from './panel.js'
import {vidrio} from '../techo/motor.js'

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),escena=new T.Scene()
const cam=new T.PerspectiveCamera(31,1,.009,48)
const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(!context)$('error').hidden=false
const motor=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
motor.setPixelRatio(Math.min(devicePixelRatio,1.4))
motor.shadowMap.enabled=true;motor.shadowMap.type=T.PCFSoftShadowMap
motor.shadowMap.autoUpdate=false;motor.toneMapping=T.ACESFilmicToneMapping;motor.toneMappingExposure=1.1
const control=new OrbitControls(cam,canvas)
control.minDistance=.105;control.maxDistance=14;control.maxPolarAngle=Math.PI*.49
control.zoomSpeed=.8;control.rotateSpeed=.6;control.screenSpacePanning=true
const centro=v(12,0,1.65),local=(x,y,z)=>v(x,y,z).add(centro)
const luz=new T.DirectionalLight(0xfff2d2,2.68)
luz.position.copy(local(-2.3,5.7,2.1));luz.target.position.copy(centro)
Object.assign(luz.shadow.camera,{left:-2.9,right:2.9,top:2.9,bottom:-2.9,near:.1,far:12})
luz.shadow.camera.updateProjectionMatrix()
luz.shadow.mapSize.set(1024,1024);luz.castShadow=true;luz.shadow.normalBias=.001;luz.shadow.bias=-.00016
const borde=new T.DirectionalLight(0xe1fbff,2.03)
borde.position.set(1,1.8,-2)
escena.add(luz,luz.target,borde,new T.HemisphereLight(0xfffbed,0xd9ceb2,1.38))
const piso=new T.Mesh(new T.PlaneGeometry(38,38),new T.ShadowMaterial({color:0x273829,opacity:.175}))
piso.rotation.x=-Math.PI/2;piso.position.copy(centro);piso.receiveShadow=true;escena.add(piso)
const madera=wood(0xba7943),herraje=metal(0x466056),laton=metal(0xd9b875)
const escenarios={},equipos={},red=redDeAgua(escena)
const cubierta=group(escena,...centro.toArray())
for(const z of [-.51,.51])box(cubierta,herraje,0,vidrio(centro.z+z),z,3.09,.038,.043)
for(const x of [-1.51,-.4,.72,1.51]){
 box(cubierta,herraje,x,vidrio(centro.z),0,.036,.033,1.16).rotation.x=-Math.atan(.375)
}
const cristal=standard(0xbde8ea,{roughness:.21,transparent:true,opacity:.13,depthWrite:false})
box(cubierta,cristal,0,vidrio(centro.z)+.023,0,3.013,.012,1.08).rotation.x=-Math.atan(.375)
batch(cubierta)
function crearSitio(solo){
 const raiz=group(escena,...centro.toArray()),mueble=group(raiz),puntos=[],copas=[]
 const x=solo?.46:.55,ancho=1.39,fondo=.924
 const h=solo?.389:.347
 const tierra=standard(0x473125)
 if(solo){
  const barro=standard(0xba5734,{roughness:.81})
  cyl(mueble,barro,x,.19,0,.238,.369,.168,64)
  for(const [y,r,a,c] of [[.025,.17,.011,barro],[.314,.229,.009,barro],[.351,.239,.01,0xe6ae7b],[.39,.24,.018,barro]]){
   ring(mueble,c,x,y,0,r,a,64)
  }
  cyl(mueble,tierra,x,h-.01,0,.224,.02,.224,56)
  contact(raiz,x,0,0,.76,.76,.78)
 }else{
  box(mueble,tierra,x,h-.04,0,ancho-.04,.08,fondo-.04,.012)
  for(const s of [-1,1]){
   for(let i=0;i<3;i++){
    box(mueble,madera,x,.075+.121*i,s*fondo/2,ancho,.118,.041,.007)
    box(mueble,madera,x+s*ancho/2,.075+.121*i,0,.042,.118,fondo,.006)
   }
   box(mueble,madera,x,.389,s*fondo/2,ancho+.083,.031,.075,.005)
   box(mueble,madera,x+s*ancho/2,.389,0,.076,.031,fondo-.075,.005)
   for(const t of [-1,1]){
    const a=x+t*ancho/2
    box(mueble,herraje,a,.189,s*(fondo/2+.024),.084,.366,.021,.003)
    box(mueble,herraje,a+t*.028,.189,s*(fondo/2-.019),.015,.364,.078,.003)
    for(const y of [.058,.189,.327])cyl(mueble,laton,a,y,s*(fondo/2+.037),.009,.009,.009,8).rotation.x=Math.PI/2
   }
  }
  contact(raiz,x,0,0,ancho*1.71,fondo*1.89,.74)
 }
 let seed=1067
 const azar=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let j=0;j<(solo?100:315);j++){
  const dx=(azar()-.5)*(solo?.421:1.28),dz=(azar()-.5)*(solo?.421:.79)
  if(solo&&Math.hypot(dx,dz)>.22)continue
  const r=.0015+.006*azar()
  cyl(mueble,[0x644433,0x322219,0xb68e5c][j%3],x+dx,h,dz,r,r,r*.81,5).rotation.z=azar()
 }
 const especies=solo?['O001']:['O021','O001','F001','X001','O001','F001']
 especies.forEach((clave,i)=>{
  const e=porClave.get(clave),q=group(raiz),k=solo?'patio':'sector-'+i
  const a=x+(solo?0:(i%3-1)*.429),z=solo?0:i<3?-.204:.204
  const suelo=local(a,h,z)
  planta(q,e,{pose:clave==='O001'?6.94:6.31,semillaVisual:i*897+77,macetaReal:true,cultivar:i===4?2:0,contexto:'estudio',lod:1})
  const tam=new T.Box3().setFromObject(q).getSize(v())
  const escala=Math.min((solo?.568:clave==='X001'?.254:.311)/Math.max(tam.x,tam.z),(solo?.68:.425)/tam.y)
  q.scale.setScalar(escala);q.position.set(a,h,z)
  q.rotation.y=azar()*Math.PI
  q.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
  const marca=group(raiz,a,h+.001,z)
  const humedo=standard(0x221b17,{roughness:.39,transparent:true,opacity:.68,depthWrite:false})
  cyl(marca,humedo,0,0,0,solo?.211:.157,.001,solo?.211:.157,30)
  const alto=tam.y*escala
  puntos.push({k,x:suelo.x,y:h,z:suelo.z,r:solo?.212:.181,alto})
  copas.push({q,k,clave,marca,etiqueta:local(a,solo?h+alto+.082:i<3?h+.589:h+.009,solo?z:i<3?z-.092:z+.231)})
 })
 batch(mueble)
 return {raiz,puntos,copas}
}
let nivel=1,sitio='bancal',vista='general',bomba,grupo,s,tiempo,pausa=false,seleccion=0
const textos=['La manguera sube por el borde. Cada cuello curvo deja caer gotas junto a la raíz. La llave solo abre o cierra el paso.',
 'El carro alimenta una línea elevada con boquillas de latón. Prueba el horario y el caudal o cambia a goteros curvos.',
 'Los rieles cuelgan del techo. En automático, el sensor de cada planta decide cuándo regar y cuándo detenerse.']
const marcar=(campo,val)=>document.querySelectorAll('[data-'+campo+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[campo]===String(val))))
const texto=(id,valor)=>{if($(id).textContent!==String(valor))$(id).textContent=valor}
function encuadrar(){
 const solo=sitio==='maceta',techo=nivel===3
 const ajuste=Math.max(1,(techo&&vista==='general'?.96:1.48)/cam.aspect)
 const toma=(p,dir,d,factor=ajuste)=>{
  control.target.copy(p);cam.position.copy(p).addScaledVector(v(...dir).normalize(),d*factor)
  control.update()
 }
 const a=red.salidas.find(q=>q.k===grupo.copas[seleccion].k)||red.salidas.at(-1)
 if(vista==='boca'&&!a)vista='general'
 if(vista==='equipo')toma(bomba.raiz.position.clone().add(v(0,nivel===2?.422:.515,0)),[.34,.44,1],nivel===2?2.98:3.14,Math.max(1,(nivel===2?1.24:.78)/cam.aspect))
 else if(vista==='boca'){
  const baja=redDe(s).nivel===1||redDe(s).aereo===false
  toma(a.boca.clone().add(v(0,baja?-.014:-.078,0)),[baja?1.8:.56,baja?.31:-.19,1],baja?.64:.94,Math.max(1,.9/cam.aspect))
 }else if(vista==='arriba'){
  toma(local(solo?-.08:0,techo?1.15:.32,0),[0,1,.005],techo?6.14:4.05)
 }else if(techo)toma(local(-.03,1.84,0),[.415,.38,1],9.93,Math.max(1,.88/cam.aspect))
 else toma(local(solo?-.13:.005,.444,0),[.365,.515,1],(solo?3.59:4.14)+(nivel===2?.25:0))
 marcar('v',vista)
}
function tamano(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 cam.aspect=w/h;cam.updateProjectionMatrix();motor.setSize(w,h,false)
 if(bomba)encuadrar()
}
tamano();window.addEventListener('resize',tamano)
function tender(){
 red.trazar(s,bomba,grupo.puntos)
 const r=redDe(s)
 for(const c of grupo.copas){
  const activo=elegida(r,s.plantas[c.k])
  c.pin.setAttribute('aria-pressed',activo);c.fila.classList.toggle('on',activo)
  c.fila.setAttribute('aria-pressed',activo)
 }
 $('programa').innerHTML=nivel===1?'':'<h2>Programa diario</h2>'+campos(r)
 $('llave').textContent=s.cuidados.abierto?'Cerrar llave':'Abrir llave'
 motor.shadowMap.needsUpdate=true
 if(vista==='boca')encuadrar()
}
function aplicar(o){
 const res=configurar(s,o)
 if(res.error)throw new Error(res.error)
 tender()
}
// Al comparar montajes se conserva el programa de cada máquina.
// Las conexiones y el agua de prueba pertenecen al bancal o a la maceta.
const programas=new Map()
function iniciar(restaurar=false){
 if(s){
  const r=redDe(s)
  programas.set(r.nivel,{...r,cercanas:true,seleccion:{}})
 }
 if(grupo)grupo.raiz.visible=false
 if(bomba)bomba.raiz.visible=false
 const solo=sitio==='maceta',kit=kits[nivel-1]
 grupo=escenarios[sitio]??=crearSitio(solo)
 bomba=equipos[nivel]??=maquina(escena,nivel)
 bomba.raiz.position.copy(local(solo?-.671:-.848,0,.094))
 grupo.raiz.visible=bomba.raiz.visible=true;cubierta.visible=nivel===3
 $('escena').classList.toggle('niebla',nivel!==1)
 const redPrevia=restaurar&&s?redDe(s):programas.get(nivel)??nuevaRed(nivel)
 s={riego:true,cuidados:{red:redPrevia,abierto:true,ml:0},plantas:{}}
 tiempo=nivel===1?7:redPrevia.inicio
 pausa=false;seleccion=solo?0:4
 $('filas').replaceChildren();$('pines').replaceChildren()
 grupo.copas.forEach((c,i)=>{
  const {k,clave}=c,e=porClave.get(clave),pt=grupo.puntos[i]
  const p=s.plantas[k]={lugar:k,id:i+1,clave,pos:pt,agua:solo?20:[22,13,37,32,21,16][i],cuidados:{}}
  const [min,max]=margen(p)
  const pin=c.pin=document.createElement('button'),fila=c.fila=document.createElement('button')
  pin.textContent=i+1;pin.title=e.nombre+' · Conectar o retirar'
  pin.setAttribute('aria-label',pin.title)
  fila.className='linea'
  fila.innerHTML='<i>'+(i+1)+'</i><span>'+e.nombre+'</span><em style="--min:'+min+'%;--zona:'+(max-min)+'%"><u></u></em><strong></strong>'
  c.valor=fila.querySelector('strong');c.barra=fila.querySelector('u')
  pin.onclick=fila.onclick=()=>{seleccion=i;aplicar({accion:'conexion',lugar:k,id:p.id})}
  $('pines').append(pin);$('filas').append(fila)
 })
 texto('titulo',kit.nombre);texto('descripcion',textos[nivel-1]);texto('nivel','NIVEL 0'+nivel+'   /   03')
 texto('radio',nivel===3?'Bajo techo':'Radio de '+kit.radio+' m')
 texto('nota','La prueba comienza con la llave abierta. Adelanta el reloj para ver el secado y los ciclos de riego. Tu campaña no cambia.')
 texto('pausa','Pausar')
 marcar('n',nivel);marcar('s',sitio);tender();encuadrar()
}
function simular(seg){
 // Simular el secado de un ejemplar adulto con la misma escala que la campaña.
 while(seg>1e-7){
  const dt=Math.min(seg,1)
  distribuir(s,{cuidados:{bomba:bomba.raiz.position}},dt,tiempo)
  for(const p of Object.values(s.plantas)){
   const e=porClave.get(p.clave),[a,b]=margen(p),dif=1+.2*(comercial(e).dificultad-1)
   const secado=(b-a)*.55*dif/Math.max(3000,e.segundos*.6)
   const exceso=Math.min(dt,Math.max(0,p.agua-b)*.75)
   p.agua=Math.max(0,p.agua-exceso/.75-(dt-exceso)*secado)
  }
  tiempo=(tiempo+dt/120)%24;seg-=dt
 }
}
const pos=v()
function refrescar(dt){
 const t=s.cuidados,n=red.paso(s,bomba,dt,tiempo),r=t.red
 texto('litros',(t.ml/1000).toLocaleString('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2})+' L')
 texto('salidas',red.salidas.length+' / '+grupo.copas.length);texto('activas',n);texto('reloj',hora(tiempo))
 texto('estado',pausa?'Simulación en pausa':!t.abierto?'Llave cerrada':!red.salidas.length?'Elige una planta para conectar la línea':!horario(r,tiempo)?'Próximo riego a las '+hora(r.inicio):!n?r.automatico?'Sensores en espera · Humedad suficiente':'Reserva llena':'Regando · '+(r.automatico?'Por humedad':nivel===1?'Llave abierta':'Por horario'))
 for(const c of grupo.copas){
  const p=s.plantas[c.k],a=Math.round(p.agua),[min,max]=margen(p)
  c.marca.scale.setScalar(Math.sqrt(p.agua/100))
  if(c.valor.textContent!==a+'%'){
   c.valor.textContent=a+'%';c.barra.style.width=a+'%';c.valor.classList.toggle('seco',a<min||a>max)
  }
  const q=pos.copy(c.etiqueta).project(cam)
  c.pin.hidden=!['general','arriba'].includes(vista)||q.z>1||Math.abs(q.x)>.94||Math.abs(q.y)>.73
  if(!c.pin.hidden)c.pin.style.transform='translate(-50%,-50%) translate('+Math.round((q.x+1)*canvas.clientWidth/2)+'px,'+Math.round((1-q.y)*canvas.clientHeight/2)+'px)'
 }
}
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nivel=+b.dataset.n;vista='general';iniciar()})
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sitio=b.dataset.s;vista='general';iniciar()})
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{vista=b.dataset.v;encuadrar()})
$('programa').onchange=e=>aplicar(ajuste(redDe(s),e.target))
$('llave').onclick=()=>{s.cuidados.abierto=!s.cuidados.abierto;tender()}
$('reset').onclick=()=>iniciar(true)
$('todo').onclick=()=>aplicar({accion:'tender',cercanas:true})
$('nada').onclick=()=>aplicar({accion:'tender',cercanas:false})
$('hora').onclick=()=>simular(120)
$('noche').onclick=()=>simular(1440)
$('pausa').onclick=()=>{pausa=!pausa;texto('pausa',pausa?'Reanudar':'Pausar')}
iniciar()
let ultimo=performance.now()
function frame(t){
 const dt=pausa?0:Math.max(0,Math.min(.1,(t-ultimo)/1000));ultimo=t
 simular(dt);refrescar(dt);motor.render(escena,cam)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
