import {sinLeer} from './administracion.js'

// La insignia sigue la tapa incluso con el escritorio girado o el PC apagado.
// Está en el plano de la pantalla, fuera de los objetos de interacción.
export function insigniaCata(ctx,pc){
 const globo=document.createElement('div')
 globo.className='aviso-cata'
 globo.hidden=true
 globo.setAttribute('aria-label','Un mensaje nuevo de Cata en el notebook')
 globo.innerHTML='<svg width="25" height="23" viewBox="0 0 25 23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M5 2h15q3 0 3 3v10q0 3-3 3h-8l-6 4v-4H5q-3 0-3-3V5q0-3 3-3Z"/><path d="M7 8h11M7 12h7"/></svg><b>1</b>'
 const css=document.createElement('style')
 css.textContent=`
 .aviso-cata{position:fixed;z-index:8;left:0;top:0;pointer-events:none;width:43px;height:36px;
 border:1px solid #fff6dca6;border-radius:13px;color:#fff8da;background:#134237ed;box-shadow:0 3px 10px #0e281f55}
 .aviso-cata svg{display:block;margin:6px auto}
 .aviso-cata b{position:absolute;top:-7px;right:-8px;background:#b8432e;color:white;
 border-radius:50%;border:2px solid #fff6de;text-align:center;width:19px;font:700 14px/19px DMInvernadero,Arial,sans-serif}`
 document.head.append(css);document.body.append(globo)
 const punto=new ctx.T.Vector3()
 function ocultar(){if(!globo.hidden)globo.hidden=true}
 function paso(){
  const {camera,datos,ctrl}=ctx
  if(ctx.enModal||ctx.camara.activa||ctx.rueda.abierta||ctrl.moving||camera.position.x<8.4||
     !sinLeer(ctx.juego.leer(),datos.prologo))return ocultar()
  pc.pantalla.localToWorld(punto.set(0,0,0))
  if(punto.distanceToSquared(camera.position)>36)return ocultar()
  punto.y+=datos.apagado ? .10 : .17
  punto.project(camera)
  if(punto.z< -1||punto.z>1||Math.abs(punto.x)>.9||Math.abs(punto.y)>.86)return ocultar()
  globo.style.transform='translate('+Math.round((1+punto.x)*innerWidth/2-22)+'px,'+Math.round((1-punto.y)*innerHeight/2-43)+'px)'
  if(globo.hidden)globo.hidden=false
 }
 return {paso,ocultar}
}
