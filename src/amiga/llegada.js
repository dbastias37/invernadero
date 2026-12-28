import {PerspectiveCamera,MathUtils} from 'three'
import {touches} from '../physics.js'
import {angulo} from './rutas.js'
import {posturaPuerta,inicio,fin as finGesto,toques,distanciaVidrio} from './puerta.js'

const {smoothstep,lerp,clamp}=MathUtils
const rampa=(t,a,b)=>smoothstep(t,a,b)
const frente=Math.PI/2
const umbral={x:-distanciaVidrio*.01,z:4.53}
const sonidos=[8.08,...toques]

export function vereda(t){
 if(t<4.2){
  const u=t/4.2
  return {x:-1.96+.87*u,z:2.02+2.04*u-.1*u*u,
   giro:Math.atan2(.87,2.04-.2*u),vel:Math.hypot(.87,2.04-.2*u)/4.2,
   accion:t<2.35?'paso':'rastro',yaw:.14*Math.sin(t*3)}
 }
 if(t<7.4){
  const u=(t-4.2)/3.2,v=u*(2-u),dx=1.09+umbral.x,dz=.57
  return {x:-1.09+dx*v,z:3.96+dz*(1-(1-v)**2),giro:Math.atan2(dx,dz*2*(1-v)),
   vel:2*(1-u)/3.2*Math.hypot(dx,2*dz*(1-v)),accion:t<5.6?'rastro':t<6.78?'paso':'curiosa',
   alto:rampa(t,6.1,7.4)*.38}
 }
 const puerta=posturaPuerta(t),alza=puerta?.alza||0
 const accion=t<inicio?'maullar':t<finGesto?'atenta':'sentada'
 return {...umbral,x:umbral.x+(puerta?.centro||0)*.01,giro:frente,vel:0,accion,puerta,
  alto:.38+.18*alza,yaw:lerp(.15*Math.sin(t*2),-.16,alza)}
}

// Se evalúa en cada final de trabajo y al cargar, nunca por cada fotograma.
export function crearLlegada(ctx){
 const {amiga,ctrl,datos,juego,sonido,avisar}=ctx
 const cam=new PerspectiveCamera(39,1,.018,100)
 const velo=document.createElement('div'),titulo=document.createElement('div')
 velo.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:190;background:black'
 titulo.style.cssText='position:fixed;bottom:15%;left:1%;width:36%;pointer-events:none;z-index:189;text-align:center;color:#fff6dd;font:italic 600 clamp(30px,4vw,68px) JardinHoja,Georgia,serif;text-shadow:0 2px 14px #1b241d,0 1px 4px #1b241d'
 titulo.textContent='Amiga'
 let cine='',t=0,pendiente=false,fin,mirador,espera=0,primera=false
 const historia=()=>datos.prologo?.amiga
 const fase=()=>historia()?.fase
 function avanzar(nombre){
  historia().fase=nombre
  ctx.guardar()
 }
 function revisar(){
  const e=juego.leer()
  if(!historia()&&e?.fisica&&e.sede==='hoja'&&!e.restaurada&&!juego.ensayo)
   pendiente=!ctx.obras.faltas().length
 }
 function iniciar(){
  pendiente=false;espera=0;revisar()
  ctrl.ajustes.esperaAmiga=fase()==='puerta'
  if(fase()==='puerta')ctrl.cerrarEntrada()
 }
 function terminar(){
  cine='';velo.remove();titulo.remove()
  ctx.modal(false);ctrl.look()
  ctx.prologo.pausa(false)
  ctx.renderer.shadowMap.needsUpdate=true
 }
 function salir(){
  if(cine)terminar()
  pendiente=ctrl.ajustes.esperaAmiga=false
  // Si se abandona esperando en la puerta, su grupo vuelve a la escena habitual.
  amiga.retirar()
 }
 function comenzar(toma){
  cine=toma;t=0;primera=true
  ctx.modal(true);ctx.prologo.pausa(true)
  ctx.equipar(null)
  velo.style.opacity='0';document.body.append(velo)
  if(toma==='entrar'){
   titulo.style.opacity='0';document.body.append(titulo)
   // Persistir la apertura antes de recorrer el umbral.
   avanzar('entrada')
  }
 }
 function plano(x,y,z,a,b,c,fov){
  cam.aspect=ctx.camera.aspect
  cam.fov=cam.aspect<1?Math.min(79,fov/cam.aspect):fov
  cam.position.set(x,y,z);cam.lookAt(a,b,c)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function posar(dt,q){
  amiga.actuar(dt,q.accion,q.x,q.z,q.giro,q.vel,{alto:q.alto,yaw:q.yaw,puerta:q.puerta,inmediato:primera})
  primera=false
 }
 function exterior(dt){
  const s=t-.72
  if(s<0){velo.style.opacity=String(rampa(t,0,.61));return}
  if(primera){
   ctrl.ajustes.esperaAmiga=true
   ctrl.cerrarEntrada()
   Object.assign(ctrl.player,{x:1.15,z:4.94,side:0})
   ctx.mirar(0,.58,4.59)
   // Cargar durante la presentación deja a la gata esperando, sin repetir planos.
   datos.prologo.amiga={fase:'puerta'};ctx.guardar()
  }
  const q=vereda(s)
  posar(dt,q)
  const {x,z}=q
  if(s<2.7)plano(-3.89+.16*s,.74,5.02+.08*s,x+.26,.36,z+.39,41)
  else if(s<5.6)plano(x-.63,.125,z+.86,x+.05,.17,z+.16,31)
  else if(s<7.4)plano(-1.76,.52,3.35,x+.14,.23,z,33)
  else if(s<inicio)plano(-.079,.5,5.02-.045*(s-7.4),x+.165,.302,z+.005,34)
  else if(s<finGesto){
   const u=rampa(s,inicio,inicio+.93)*(1-rampa(s,finGesto-1,finGesto))
   plano(-1.54+.18*u,.235,z-.56+.03*(s-inicio),-.19,.268+.072*u,z+.03,35)
  }else plano(-1.68-.09*(s-finGesto),.48,5.67,x+.13,.29,z,37)
  for(const golpe of sonidos)if(s>=golpe&&s-dt<golpe)sonido(golpe===8.08?'amiga':'patita')
  velo.style.opacity=String(Math.max(1-rampa(s,0,.65),rampa(s,12.73,13.39)))
  if(s>=13.4){cine='volver';t=0}
 }
 function esperar(dt){
  espera+=dt
  const ciclo=espera%14
  posar(dt,{...umbral,accion:ciclo>11.85?'pedir':'sentada',vel:0,giro:frente,alto:.37,yaw:.16*Math.sin(espera)})
  if(ciclo>=12.56&&ciclo-dt<12.56)sonido('amiga')
 }
 function prepararEntrada(){
  const obstaculos=ctrl.obstaculos()
  const libre=(p,r)=>!obstaculos.some(b=>touches(b,p.x,p.z,r))
  // La franja reservada a las hojas sigue libre aunque se hayan movido los muebles.
  for(const x of [1.83,1.65,1.56,1.38,1.16])for(const z of [4.56,4.83,5.09]){
   const punto={x,z}
   if(!libre(punto,.21))continue
   for(const [dx,dz] of [[.82,.6],[.86,-.55],[.22,.92],[-.14,-.88],[-.78,.61]]){
    const ojo={x:x+dx,z:z+dz}
    if(ojo.x>.38&&libre(ojo,.28)&&libre({x:x+dx*.5,z:z+dz*.5},.13)){
     fin=punto;mirador=ojo;return
    }
   }
  }
  fin={x:1.03,z:4.51};mirador={x:1.1,z:5.36}
 }
 function interior(dt){
  const s=t-.53
  if(s<0){velo.style.opacity=String(rampa(t,0,.49));return}
  if(primera)prepararEntrada()
  const u=clamp(s/3.45,0,1),v=u*u*(3-2*u),dist=fin.x-umbral.x
  const x=lerp(umbral.x,fin.x,v),z=lerp(umbral.z,fin.z,v*v)
  const giro=Math.atan2(dist,2*v*(fin.z-umbral.z))
  const puntoFinal=angulo(fin,mirador)
  const rotar=Math.atan2(Math.sin(puntoFinal-giro),Math.cos(puntoFinal-giro))
  posar(dt,{x,z,vel:dist*6*u*(1-u)/3.45,giro:giro+rotar*rampa(s,2.89,3.95),
   accion:s<3.1?'saludar':s<4.1?'curiosa':'sentada',alto:.39*rampa(s,2.95,4.47)})
  if(s<2.24)plano(fin.x-.08,.28,fin.z+.51,x,.21,z,39)
  else plano(mirador.x,.42,mirador.z,x,.26,z,36)
  titulo.style.opacity=String(rampa(s,3.57,4.24)*(1-rampa(s,5.24,5.89)))
  velo.style.opacity=String(Math.max(1-rampa(s,0,.48),rampa(s,5.47,6.06)))
  if(s>=6.08){
   Object.assign(ctrl.player,mirador,{side:0})
   ctx.mirar(x,.25,z)
   amiga.recibir();ctrl.ajustes.esperaAmiga=false
   avanzar('caricia')
   cine='cuidar';t=0
  }
 }
 function paso(dt){
  if(cine){
   t+=dt
   if(cine==='llegar')return exterior(dt)
   if(cine==='entrar')return interior(dt)
   if(cine==='volver')esperar(dt)
   velo.style.opacity=String(1-rampa(t,0,.65))
   if(t>=.65){
    const vuelta=cine==='volver'
    terminar()
    if(vuelta)avisar('Hay una gatita en la puerta. Ábrele para dejarla pasar.')
    else{
     avisar('Conoce a Amiga. Puedes acariciarla, darle agua o jugar con ella.')
     ctx.rueda.presentarAmiga(ctx.tactil)
    }
   }
   return
  }
  if(ctx.enModal||ctrl.moving||ctrl.turning||ctx.camara.activa||ctx.techo.subida||ctx.prologo.ubicando||ctx.prologo.llevando||ctx.reparto.dialogo)return
  if(pendiente){
   pendiente=false
   comenzar('llegar')
  }else if(fase()==='puerta'){
   esperar(dt)
   const d=ctrl.actuators.calle
   if(d.target&&d.t>=.96)comenzar('entrar')
  }else if(fase()==='entrada'){
   // Las hojas nacen cerradas al cargar. Recuperar la animación de apertura.
   ctrl.ajustes.esperaAmiga=true
   const puerta=ctrl.actuators.calle
   puerta.direction=1;puerta.target=1
   esperar(dt)
   if(puerta.t>=.96)comenzar('entrar')
  }else if(fase()==='caricia'&&['caricia','mimo'].includes(amiga.id)){
   avanzar('foto')
   avisar('¡Le gustó! Sácale una foto para Cata.')
  }
 }
 return {iniciar,revisar,paso,salir,get fase(){return fase()},get cine(){return !!cine},
  get camara(){return (cine==='llegar'&&t>=.72||cine==='entrar'&&t>=.53)?cam:null},
  get musica(){return cine==='llegar'||cine==='volver'?'vereda':cine==='entrar'||['caricia','foto','correo'].includes(fase())?'amiga':''}}
}
