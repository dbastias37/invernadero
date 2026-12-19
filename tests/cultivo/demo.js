import {T,group,box,cyl,clay,green,ball,sign,writing,ring} from '../../src/art.js'
import {makeBuilding} from '../../src/building.js'
import {street} from '../../src/street.js'
import {objects} from '../../src/objects.js'
import {lighting} from '../../src/light.js'
import {makePlayer,walls,footprint,walk,leafRect,dt} from '../../src/physics.js'
import {montarInterfaz} from '../../src/interfaz/index.js'
import {hora} from '../../src/cultivo/index.js'
import {crearArte,follaje} from './arte.js'
import {crearDoble} from './logistica.js'

const canvas=document.querySelector('#escena')
let almacen
try{almacen=localStorage}catch{}
const juego=crearDoble(almacen)
let propietaria=true
if(navigator.locks){
  navigator.locks.request('invernadero:02c:demo:1',{ifAvailable:true},lock=>{
    if(!lock){
      propietaria=false
      const aviso=document.createElement('p')
      aviso.className='aviso'
      aviso.textContent='Esta partida ya está abierta. Cierra la otra pestaña y vuelve a cargar aquí.'
      document.querySelector('.campana').inert=true
      document.body.append(aviso)
      return
    }
    return new Promise(resolver=>window.addEventListener('pagehide',resolver,{once:true}))
  })
}
const renderer=new T.WebGLRenderer({canvas,antialias:true})
const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
const suave=dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.018,115)
const edificio=makeBuilding(scene),muebles=objects(scene),arte=crearArte(muebles)
street(scene,edificio.lamps)
const encender=lighting(scene,renderer,edificio.lamps)
scene.traverse(m=>{if(m.isDirectionalLight)m.shadow.mapSize.setScalar(suave?512:1536)})
const jugador=makePlayer()
Object.assign(jugador,{x:10.6,z:2.34,yaw:Math.PI/2,pitch:-.62})
const hojas=edificio.leaves
const held=new Set(),ray=new T.Raycaster(),centro=new T.Vector2()
let modo='menu',vista={portada:true,ajustes:{}},mirada=()=>{},arrastre=false
let ancla=0,previo=0,acum=0,oculta=false,ultimoRender=0
function reloj(tipo,segundos=0){
  const s=juego.leer()
  return juego.enviar({tipo,opId:crypto.randomUUID(),payload:{ahoraUTC:Date.now(),segundos},actor:'local',version:1,
    revision:s.revision,sede:s.sede})
}
const activa=()=>propietaria&&!vista.portada&&!vista.pausa&&!oculta
function tic(ahora,forzar=false){
  if(!activa())return
  const segundos=Math.max(0,(ahora-ancla)/1000)
  if(segundos>=1||forzar){
    const n=forzar?segundos:Math.floor(segundos)
    ancla+=n*1000
    return reloj('avanzar',n)
  }
}
const entrada={
  capturar(m){modo=m;held.clear();arrastre=false;if(m==='mundo')requestAnimationFrame(()=>{if(modo==='mundo')canvas.focus({preventScroll:true})})},
  vista(v){
    const antes=activa()
    if(antes&&(v.pausa||v.portada))tic(performance.now(),true)
    const cambio=vista.portada!==v.portada||modo==='mundo'||v.pagina==='menu'
    vista=v
    if(!antes&&activa())ancla=performance.now()
    if(cambio)ultimoRender=0
  },
  async reanudar(){await reloj('reanudar');ancla=performance.now()},
  async guardar(){await tic(performance.now(),true);await reloj('avanzar',0)},
  async volver(){if(oculta){oculta=false;await this.reanudar()}},
  mirar(fn){mirada=fn;return ()=>{mirada=()=>{}}}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&activa()){tic(performance.now(),true);oculta=true;held.clear()}
  else if(!document.hidden&&oculta&&vista.pagina!=='mundo')entrada.volver()
})
window.addEventListener('pagehide',()=>tic(performance.now(),true))
window.addEventListener('keydown',e=>{if(modo==='mundo')held.add(e.code)})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>{arrastre=false;held.clear()})
canvas.onpointerdown=e=>{if(modo==='mundo'){arrastre=true;canvas.setPointerCapture(e.pointerId)}}
canvas.onlostpointercapture=()=>arrastre=false
canvas.onpointermove=e=>{
  if(!arrastre||modo!=='mundo')return
  const k=vista.ajustes.sensibilidad*.000034
  jugador.yaw-=e.movementX*k;jugador.pitch=T.MathUtils.clamp(jugador.pitch-e.movementY*k,-1.5,1.5)
}
function ajustar(){
  renderer.setPixelRatio(suave?Math.min(.8,1000/innerWidth):1);renderer.setSize(innerWidth,innerHeight,false)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ultimoRender=0
}
window.addEventListener('resize',ajustar);ajustar()
for(const [i,z] of [1.12,2.04,3.04,6.63,7.59,8.47].entries()){
  const g=group(scene,-.52,0,z)
  const scale=i%2?1.23:1.9;g.scale.setScalar(scale)
  cyl(g,i%2?green:clay,0,.1,0,.116,.2,.084)
  const planta=group(g,0,.196,0)
  follaje(planta,['tagetes_patula','lavandula_angustifolia','echeveria_elegans'][i%3],i)
}
const vegetacion=new Map()
const tierra=group(scene,11.8,.267,3.6)
box(tierra,0x60432f,0,0,0,1.12,.047,.72)
const tablero=group(scene,9.4,.807,2.34)
box(tablero,0x2c393b,-.109,.116,0,.018,.234,.36,.005)
box(tablero,0xc1e7dc,-.098,.116,0,.008,.204,.32)
sign(tablero,-.092,.151,0,.26,.052,Math.PI/2,writing('Segunda Hoja','#214c42'))
box(tablero,green,-.091,.092,0,.004,.033,.17)
sign(tablero,-.086,.092,0,.147,.023,Math.PI/2,writing('Rama y Clavo'))
for(let j=0;j<6;j++)for(let k=0;k<13;k++)
  box(tablero,0x444d49,-.076+j*.022,.003,(k-6)*.024,.018,.005,.02,.002)
box(tablero,0x414c4b,.09,.003,0,.055,.004,.10,.005)
muebles.get('martillo').node.visible=false
const taza=group(scene,9.51,.76,1.86)
cyl(taza,0xe6c79a,0,.059,0,.048,.118,.04)
cyl(taza,0x573119,0,.118,0,.043,.002)
ring(taza,0xe6c79a,0,.064,.048,.031,.008).rotation.z=Math.PI/2
ring(taza,0x8e5b36,0,.002,.16,.052,.002)
box(scene,green,9.37,.78,1.55,.275,.035,.196,.012)
sign(scene,9.37,.799,1.55,.165,.039,Math.PI/2,writing('Cuaderno')).rotateX(-Math.PI/2)
const suciedad=group(scene)
for(let j=0;j<60;j++)ball(suciedad,j%2?0xad713b:0x957040,2+(j*13%39)*.09,.012,1+(j*19%73)*.1,.033,.004,.062).rotation.y=j
function colocar(p,n){
  const u=p.ubicacion
  if(p.aislada)n.position.set(11.8,1.24,.65)
  else if(p.rescate)n.position.set(.81,.76,1.98)
  else if(p.enMano)n.position.set(9.3,.87,6.11)
  else if(u.soporte==='bandeja-01')n.position.set(9.21+u.columna*.09,.937,5.63+u.fila*.085)
  else if(u.soporte==='cajon-01')n.position.set(11.4+u.columna*.4,.29,3.4+u.fila*.4)
  else n.position.set(3.1+Number(p.id.split('-').at(-1)%4)*.41,.79,p.venta==='exhibida'?2.79:2.43)
}
function sincronizar(s){
  const l=s.logistica
  muebles.get('meson').node.visible=!!l.mesa
  muebles.get('cajon-01').node.visible=tierra.visible=!!l.inventario.kit
  muebles.get('almaciguero').node.visible=!!l.inventario.bandeja
  suciedad.visible=!l.hechas.includes('Barrer el salón')
  for(const [k,obj] of vegetacion)if(!s.cultivo.plantas[k]||s.cultivo.plantas[k].final){
    obj.vista?.destruir();vegetacion.delete(k)
  }
  for(const p of Object.values(s.cultivo.plantas)){
    if(p.final)continue
    const solo=p.indice<4
    let o=vegetacion.get(p.id)
    if(o&&o.solo===solo){
      if(o.vista){o.vista.actualizar(p,0);colocar(p,o.vista.raiz)}
      continue
    }
    o?.vista?.destruir();o={solo};vegetacion.set(p.id,o)
    arte.instanciar({...p,variante:{solo,flor:p.rescate||p.indice>=5}}).then(v=>{
      if(vegetacion.get(p.id)!==o){v.destruir();return}
      o.vista=v;scene.add(v.raiz);v.raiz.userData.accion='ver:'+p.id
      v.actualizar(p,0);colocar(p,v.raiz)
    })
  }
}
juego.suscribir(sincronizar);sincronizar(juego.leer())
for(const [k,v] of Object.entries({pc:'notebook',escritorio:'notebook',meson:'semillero','cajon-01':'plantas',mostrador:'local'}))
  muebles.get(k).node.userData.accion=v
tablero.userData.accion='notebook'
function actualizarFoco(){
  ray.setFromCamera(centro,cam);ray.far=3.8
  let n=ray.intersectObjects(scene.children,true).find(h=>!h.object.material.transparent)?.object
  while(n&&!n.userData.accion)n=n.parent
  mirada(n?.userData.accion||'')
}
function animar(ahora){
  requestAnimationFrame(animar)
  tic(performance.now())
  const delta=Math.min(.3,(ahora-previo)/1000)
  if(document.hidden)return
  const intervalo=modo==='mundo'?(suave?(held.size||arrastre?110:1150):15):vista.pagina==='menu'&&!vista.ajustes.quieto?(suave?1800:55):Infinity
  if(ultimoRender&&ahora-ultimoRender<intervalo)return
  ultimoRender=previo=ahora
  const s=juego.leer(),a=vista.ajustes
  if(vista.portada){
    const offset=a.quieto?0:Math.sin(ahora*.00023)*.08
    cam.fov=53;cam.position.set(-6.48+offset,1.52,3.88);cam.lookAt(0,1.79,2.66)
  }else{
    cam.fov=66
    if(modo==='mundo'){
      acum+=delta
      const k=n=>Number(held.has(a.teclas[n]))
      while(acum>=dt){
        const obs=[...walls,...Array.from(muebles.values()).filter(o=>!o.parent&&o.node.visible).map(footprint)]
        for(const h of hojas){
          const f=Math.abs(jugador.x-h.x)<1.65?1:0
          h.t=T.MathUtils.clamp((h.t||0)+dt*(f?2.4:-2.4),0,1)
          const borde=leafRect(h,h.t);h.pivot.rotation.y=borde.a;obs.push(borde)
        }
        walk(jugador,k('adelante')-k('atras'),k('derecha')-k('izquierda'),obs);acum-=dt
      }
    }
    cam.position.set(jugador.x,1.59+(a.quieto?0:jugador.bob),jugador.z)
    cam.rotation.set(jugador.pitch,jugador.yaw,0,'YXZ')
  }
  cam.updateProjectionMatrix()
  encender(hora(s.cultivo.seg),cam);renderer.render(scene,cam)
  if(modo==='mundo')actualizarFoco()
}
montarInterfaz({contenedor:document.body,juego,arte,entrada})
requestAnimationFrame(animar)
