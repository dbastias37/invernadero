// Ejecutar después de node build.js --test. Usa un perfil desechable sin red.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {kits,nuevaRed} from '../../src/riego/motor.js'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 for(const nivel of [1,2,3]){
  const d=structuredClone(ejemplo)
  const a=d.estado
  if(nivel!==1)a.vivero.cuidados.red=nuevaRed(nivel)
  for(const kit of kits.slice(0,nivel))a.campana.mundo.compras[kit.sku]=1
  const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:960,height:600}})
  const errores=[]
  p.on('pageerror',e=>errores.push(e.stack))
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
  await p.addInitScript(({estado,planos})=>{
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:70}))
   requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
  },d)
  await p.goto(pathToFileURL('dist/test.html').href)
  const espera=()=>p.locator('#germinando').waitFor({state:'hidden',timeout:100000})
  await espera()
  await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
  await espera()
  const estado=await p.evaluate(nivel=>{
   const {juego,scene,ctrl,mundo,vivero}=lab,{ctx}=mundo
   function mirar(x,z,a,b,c){
    Object.assign(ctrl.player,{x,z,bob:0,side:0});ctx.mirar(a,b,c)
    scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.022)
   }
   const ver=()=>juego.leer().vivero.cuidados
   const {x,z}=ctx.datos.cuidados.bomba
   function panel(){
    mirar(x,z+1.56,x,.46,z)
    mundo.tecla('KeyE',{})
    if(!document.querySelector('#riegoPanel'))throw Error('Falta el panel · '+mundo.pista().texto)
   }
   const accion=k=>{document.querySelector('#riegoPanel [data-accion='+k+']').click();mundo.paso(.02)}
   const cambiar=(k,v)=>{
    const el=document.querySelector('#riegoPanel select[name='+k+']')
    el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));mundo.paso(.02)
   }
   panel()
   if(nivel===1&&document.querySelector('#riegoPanel select'))throw Error('Nivel 1 con reloj')
   if(nivel===3){cambiar('patron','lluvia');cambiar('automatico',0)}
   if(nivel>1){cambiar('inicio',23);cambiar('horas',4);cambiar('caudal',6)}
   if(nivel===3)cambiar('automatico',1)
   accion('llave')
   const cerrada=!ver().abierto
   accion('llave');accion('recoger');accion('manual')
   if(ctx.util!=='cuidados-manguera')throw Error('Falta la manguera')
   const q=vivero.posicion('sector-3')
   mirar(q.x,q.z+.74,q.x,q.y+.02,q.z)
   const pista=mundo.pista().texto
   mundo.tecla('KeyE',{});mundo.paso(.02)
   const activas=Object.keys(ver().red.seleccion)
   if(activas.length!==1)throw Error('No conectó · '+pista)
   mundo.tecla('KeyQ',{})
   panel();accion('automatico');accion('cerrar')
   if(nivel!==3){
    panel();accion('mover')
    if(ctx.util!=='cuidados-bomba')throw Error('Falta el agarre')
    for(let i=0;i<9;i++){ctrl.player.x+=.032;mundo.paso(.02)}
    mundo.tecla('KeyE',{});mundo.paso(.02)
    if(ctx.util||ver().abierto)throw Error('No estacionó con llave cerrada')
   }
   lab.draw()
   return {cerrada,activas,red:ver().red,malla:scene.getObjectByName('Red de goteo').children.length}
  },nivel)
  assert.equal(estado.cerrada,true)
  assert.ok(estado.malla>0)
  assert.equal(estado.red.nivel,nivel)
  if(nivel>1)assert.deepEqual([estado.red.inicio,estado.red.horas,estado.red.caudal],[23,4,6])
  if(nivel===3)assert.equal(estado.red.patron,'lluvia')
  assert.deepEqual(errores,[])
  console.log('Nivel',nivel,estado)
  await p.close()
 }
}finally{await b.close()}
