// Usa la partida de Día 4 y la misma mira de la campaña.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1152,height:648}}),errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(({estado,planos})=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:85}))
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab,null,{timeout:100000})
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden',timeout:100000})
 await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()
 const foto=async id=>{
  if(!process.env.CAPTURAS)return
  await p.evaluate(()=>lab.draw())
  await p.screenshot({path:process.env.CAPTURAS+'/'+id+'.jpg',quality:95})
 }
 const r=await p.evaluate(()=>{
  const {ctrl,mundo,scene,juego,vivero}=lab,{ctx}=mundo
  const antes=juego.leer().saldo
  const goteo=!!juego.leer().vivero.cuidados?.abierto
  function mirar(x,z,a,b,c){
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(a,b,c)
   scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.026)
   return mundo.pista().texto
  }
  function deslizar(dx,dy){
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));mundo.paso(.02)
   for(let i=0;i<5;i++){
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx/5,movementY:dy/5}))
    mundo.paso(.024)
   }
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}));mundo.paso(.02)
   for(let i=0;i<48;i++)mundo.paso(.05)
  }
  function tomar(i,esperada){
   const t=mirar(19,8.95,19+(i%5-2)*.219,i<5?1.313:1.009,i<5?7.33:7.56)
   mundo.tecla('KeyE',{})
   if(ctx.util!=='cuidados-'+esperada)throw Error('Herramienta '+i+' · '+t+' · '+ctx.util)
  }
  function aplicar(x,dx,dy){
   mirar(19,8.95,19+x,.838,7.85);deslizar(dx,dy)
  }
  const q=vivero.posicion('sector-3')
  tomar(0,'N');mirar(q.x,q.z+.84,q.x,q.y+.09,q.z);deslizar(0,84)
  const n=juego.leer().vivero.plantas['sector-3'].cuidados.N
  tomar(5,'sonda');aplicar(-.343,0,85)
  tomar(6,'aro');aplicar(-.343,0,85)
  tomar(9,'oidio');aplicar(-.343,130,0)
  aplicar(.343,110,0)
  tomar(5,'sonda');aplicar(-.343,0,85);aplicar(-.343,0,85)
  if(ctx.util)throw Error('El alta no debería requerir una herramienta.')
  aplicar(-.343,0,-85)
  mundo.tecla('KeyQ',{})
  mirar(12.77,8.83,12.805,.485,7.426);deslizar(110,0)
  if(!!juego.leer().vivero.cuidados.abierto===goteo)throw Error('La válvula no giró · '+mundo.pista().texto)
  deslizar(110,0)
  window.equipo={mirar,deslizar,tomar,aplicar}
  const e=juego.leer(),s=e.vivero
  return {n,aislado:s.aislamiento,costo:antes-e.saldo,oidio:s.cuidados.stock.oidio,riego:s.riego,restaurado:!!s.cuidados.abierto===goteo}
 })
 assert.deepEqual(r,{n:33,aislado:true,costo:0,oidio:11,riego:true,restaurado:true})
 await foto('goteo')
 await p.evaluate(()=>equipo.mirar(19,9.13,19,.87,7.61))
 await foto('carro')
 await p.evaluate(()=>{
  const {mundo,ctrl,scene}=lab
  const t=equipo.mirar(19,8.95,19,.43,7.9)
  mundo.tecla('KeyE',{})
  if(mundo.ctx.util!=='cuidados-carro')throw Error('No se pudo tomar el carro · '+t)
  const carro=scene.getObjectByName('Carro de cuidados')
  for(let i=0;i<20;i++){ctrl.player.z-=.027;mundo.paso(.02)}
  mundo.ctx.canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}))
  for(let i=0;i<12;i++)mundo.paso(.02)
  mundo.tecla('KeyE',{})
  if(mundo.ctx.util||carro.position.z>7.35||Math.abs(carro.rotation.y)<.2)
   throw Error('Carro · '+[carro.position.z,carro.rotation.y,mundo.ctx.util])
 })
 await p.evaluate(()=>equipo.mirar(16.3,2.38,16.3,.89,.68))
 await foto('luces')
 assert.deepEqual(errores,[])
 console.log('Día 4 · Nutrición, diagnóstico, aislamiento, tratamiento, alta y máquina de goteo sin segundo cargo.')
}finally{await b.close()}
