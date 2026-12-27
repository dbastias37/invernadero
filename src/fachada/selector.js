import {crearDibujo} from './dibujo.js'
import {libre,requisito} from './esmalte.js'
import {nivelMercado} from '../ventas/fichas.js'
import {T} from '../art.js'
import {opciones} from './estilos.js'

export function crearSelector(ctx){
 const {estilos}=ctx.fachada
 const camara=new T.PerspectiveCamera(42,1,.025,115)
 const panel=document.createElement('section'),velo=document.createElement('div')
 const css=document.createElement('style')
 css.textContent=`
 #acabados{position:fixed;z-index:301;inset:auto 0 0;padding:5vh 12px 3vh;background:linear-gradient(transparent,#081d19cf);color:#fff6df;text-align:center;font:600 clamp(12px,1.6vh,18px) DMInvernadero,Arial,sans-serif}
 #acabados small{letter-spacing:.17em;text-transform:uppercase;color:#ffdf9c;text-shadow:0 1px 5px #07211a}
 #acabados div{display:flex;justify-content:center;align-items:center;gap:.5em;margin:.66em 0}
 #acabados strong{font:normal clamp(19px,3.3vh,38px) JardinHoja,Georgia,serif;min-width:min(52vw,11em);text-shadow:0 1px 6px #07211a}
 #acabados button{cursor:pointer;background:#142f28de;color:inherit;padding:.61em 1em;border-radius:2em;border:1px solid #fdd89770;margin:0 .2em;font:inherit}
 #acabados button:hover,#acabados button:focus-visible{outline:2px solid #fff0b7}
 #acabados div button{font:24px JardinHoja,Georgia,serif;padding:0;width:1.48em;height:1.48em}
 #acabados button:last-child[data-ok]{background:#f6d795;border-color:#f6d795;color:#17372e}
 @media(max-height:510px){#acabados{padding:4px 0}#acabados div{margin:.12em 0}#acabados div button{font-size:18px}}
 `
 velo.style.cssText='position:fixed;inset:0;background:#000;opacity:0;z-index:490;pointer-events:none'
 panel.id='acabados';panel.hidden=true
 panel.setAttribute('aria-label','Diseños de fachada')
 panel.innerHTML='<small></small><div><button aria-label="Anterior">‹</button><strong aria-live="polite"></strong><button aria-label="Siguiente">›</button></div><button>Esc · Cancelar</button><button data-ok>E · Aplicar</button>'
 document.body.append(css,panel,velo)
 const [atras,adelante,cancelar,aceptar]=panel.querySelectorAll('button')
 let tipo=null,indice=0,z=0,vista=false,ocupado=false,turno=0
 const niveles=document.createElement('nav')
 niveles.id='niveles';panel.insertBefore(niveles,cancelar)
 const dibujo=crearDibujo(panel,trazos=>{
  estilos.aplicar('vidrio',libre,trazos)
  aceptar.disabled=!trazos.length
 },ctx.prefs)
 const grupos=[0,10,18,26,34,42,libre]
 let nivel=1,restaurar
 grupos.forEach((i,j)=>{
  const b=document.createElement('button')
  b.textContent=i===libre?'Dibujar':'N'+(j+1)
  b.onclick=()=>elegir(i-indice)
  niveles.append(b)
 })
 function encuadrar(){
  camara.aspect=ctx.camera.aspect
  const a=camara.aspect
  if(tipo==='vidrio'){
   const d=Math.max(3.85,4.25/a)
   camara.position.set(-d,1.31,z)
   camara.lookAt(0,1.31-d*.135,z)
  }else if(tipo==='toldo'){
   // Dejar el tercio inferior para las opciones sin cortar el alero ni el umbral.
   const d=Math.max(9.65, .92+14.3/a)
   camara.position.set(-d,2.12,4.8)
   camara.lookAt(0,2.03-d*.108,4.8)
  }else{
   const d=Math.max(1.82,1.35/a),lado=z<4.8?1:-1
   camara.position.set(-.59-d*.9,2.07,z+lado*d*.436)
   camara.lookAt(-.59,2.08-d*.112,z)
  }
  camara.updateProjectionMatrix()
  return camara
 }
 function elegir(paso){
  const lista=opciones[tipo]
  indice=(indice+paso+lista.length)%lista.length
  const vidrio=tipo==='vidrio',manual=vidrio&&indice===libre
  panel.toggleAttribute('data-vidrio',vidrio)
  niveles.hidden=!vidrio
  aceptar.disabled=vidrio&&requisito(indice)>nivel
  dibujo.mostrar(manual)
  if(!manual)estilos.aplicar(tipo,indice)
  if(vidrio)for(const [j,b] of [...niveles.children].entries()){
   b.setAttribute('aria-pressed',String(j===(manual?6:requisito(indice)-1)))
  }
  panel.querySelector('small').textContent=(tipo==='toldo'?'Toldos':'Ambos faros')+'   ·   '+(indice+1)+' / '+lista.length
  if(vidrio)panel.querySelector('small').textContent=manual?'Ambas vitrinas':(indice+1)+' / 50 · '+(aceptar.disabled?'Se abre en nivel '+requisito(indice):'Disponible · Nivel '+nivel)
  panel.querySelector('strong').textContent=lista[indice]
  if(paso)ctx.sonido('hoja')
  ctx.renderer.shadowMap.needsUpdate=true
 }
 async function fundir(entrada,guardar=false){
  const sesion=++turno
  ocupado=true;panel.inert=true
  const negro=async opacidad=>{
   const a=velo.animate([{opacity:1-opacidad},{opacity:opacidad}],{duration:ctx.prefs.quieto?65:240,easing:'ease-in-out'})
   await a.finished
   if(turno===sesion)velo.style.opacity=opacidad
  }
  await negro(1)
  if(turno!==sesion)return
  vista=entrada;panel.hidden=!entrada;ctx.barrio.mostrar(!entrada)
  if(tipo==='vidrio'){
   if(entrada)restaurar=ctx.obras.previsualizarVidrio()
   else {restaurar?.();restaurar=null}
  }
  if(entrada)elegir(0)
  else if(guardar){
   ctx.datos.obras.fachada[tipo]=indice
   if(tipo==='vidrio'&&indice===libre)ctx.datos.obras.fachada.trazos=dibujo.trazos
   ctx.guardar();ctx.sonido('elegir')
  }else estilos.aplicar(tipo,ctx.datos.obras.fachada[tipo],ctx.datos.obras.fachada.trazos)
  // Esperar al primer fotograma en el nuevo encuadre antes de revelar la escena.
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  if(turno!==sesion)return
  await negro(0)
  if(turno!==sesion)return
  ocupado=false;panel.inert=false
  if(!entrada){tipo=null;ctx.modal(false)}
 }
 function abrir(k,lado){
  if(tipo)return
  tipo=k;z=lado
  nivel=nivelMercado(ctx.juego.leer())
  dibujo.iniciar(ctx.datos.obras.fachada.trazos)
  const anterior=ctx.datos.obras.fachada[k]
  indice=Number.isInteger(anterior)&&opciones[k][anterior]?anterior:0
  ctx.modal(true);fundir(true)
 }
 function foco(){
  if(ctx.util||ctx.ctrl.moving||ctx.enModal||ctx.camera.position.x>=0)return
  let cerca
  for(const k of ['faros','toldo','vidrio']){
   const h=ctx.ray.intersectObject(estilos.actual[k],true)[0]
   if(h&&(!cerca||h.distance<cerca.distance))cerca={...h,k}
  }
  if(!cerca)return
  const k=cerca.k
  if(k==='vidrio')return {id:k,prioridad:28,texto:'E · Diseñar vitrinas',usar:()=>abrir(k,cerca.object.position.z)}
  return {id:k,prioridad:93,texto:k==='toldo'?'E · Cambiar toldo':'E · Cambiar ambos faros',
   usar:()=>abrir(k,cerca.point.z<4.8?3.68:5.92)}
 }
 function pulsar(k){
  if(ocupado||!vista)return
  if(k==='ArrowLeft'||k==='KeyA')elegir(-1)
  if(k==='ArrowRight'||k==='KeyD')elegir(1)
  if(aceptar.disabled&&(k==='Enter'||k==='KeyE'))return
  if(['Escape','KeyQ','Enter','KeyE'].includes(k))fundir(false,k==='Enter'||k==='KeyE')
 }
 window.addEventListener('keydown',e=>{
  if(!tipo)return
  e.stopImmediatePropagation();e.preventDefault()
  if(!e.repeat)pulsar(ctx.ctrl.ajustes.teclas[e.code]||e.code)
 },true)
 atras.onclick=()=>pulsar('ArrowLeft');adelante.onclick=()=>pulsar('ArrowRight')
 cancelar.onclick=()=>pulsar('Escape');aceptar.onclick=()=>pulsar('Enter')
 return {foco,get activa(){return !!tipo},get vista(){return vista?encuadrar():null},
  iniciar(){
   const d=ctx.datos.obras
   d.fachada??={toldo:0,faros:0}
   estilos.cargar(d.fachada,ctx.juego.leer().sede)
  },
  salir(){
   restaurar?.();restaurar=null
   ctx.barrio.mostrar(true);turno++;panel.hidden=true;tipo=null;vista=ocupado=false;velo.style.opacity=0
  }}
}
