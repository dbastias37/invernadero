// BROWSER=/ruta/chromium node tests/acceso/navegador.js
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const {outputFiles}=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
 import {crearAcceso} from './src/acceso.js'
 const canvas=document.querySelector('canvas'),ctrl={player:{yaw:0,pitch:0},ajustes:{teclas:{},sensibilidad:1},look(){}}
 const ctx={canvas,ctrl,prefs:{teclas:{KeyE:'KeyI'}},avisar(){}}
 const asignar=crearAcceso(ctx)
 window.r=[]
 window.lab={asignar,ctx,ctrl,paso:()=>asignar.paso(1/50)}
 for(const e of ['keydown','keyup','mousedown','mouseup','mousemove','wheel'])
  window.addEventListener(e,a=>r.push([a.type,a.code||a.movementX||a.deltaY||0]))
 Object.defineProperty(navigator,'getGamepads',{value:()=>window.mandos||[]})
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox']})
try{
 for(const tactil of [false,true]){
  const p=await b.newPage({viewport:{width:820,height:460},offline:true,hasTouch:tactil})
  const errores=[]
  p.setDefaultTimeout(3000)
  p.on('pageerror',e=>errores.push(e.message))
  await p.setContent('<body style="margin:0"><canvas width="820" height="460" style="touch-action:none"></canvas>')
  await p.addScriptTag({content:outputFiles[0].text})
  const on=()=>p.evaluate(()=>!!document.querySelector('#mandosHoja:not([hidden])'))
  const eventos=()=>p.evaluate(()=>r.splice(0))
  assert.equal(await on(),false)
  await p.evaluate(()=>lab.asignar.iniciar())
  assert.equal(await on(),tactil)
  await p.keyboard.press('Space');await p.keyboard.down('ArrowRight')
  await p.evaluate(()=>lab.paso())
  await p.keyboard.up('ArrowRight');await p.keyboard.press('Space')
  const fijo=await eventos()
  assert.deepEqual(fijo.filter(([k])=>k.startsWith('mouse')),[['mousedown',0],['mousemove',8],['mouseup',0]])
  await p.evaluate(()=>{
   window.mandos=[{index:0,axes:[0,-1,.73,0],buttons:[{pressed:true}]}]
   lab.paso();lab.paso()
   mandos[0].buttons[7]={pressed:true};lab.paso()
   window.mandos=[];lab.paso()
  })
  const mando=await eventos()
  assert.deepEqual(mando,[['keydown','KeyI'],['keydown','KeyW'],['mousedown',0],['mousemove',6],['mouseup',0],['keyup','KeyI'],['keyup','KeyW']])
  assert.ok(await p.evaluate(()=>lab.ctrl.player.yaw<0))
  if(tactil){
   await p.locator('[data-accion=KeyE]').tap()
   assert.deepEqual(await eventos(),[['keydown','KeyI'],['keyup','KeyI']])
   const cdp=await p.context().newCDPSession(p)
   const toque=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   for(const [tipo,dx,dy] of [['andar',0,-63],['arrastre',-65,0]]){
    const a=await p.locator('[data-accion='+tipo+']').boundingBox()
    const x=a.x+a.width/2,y=a.y+a.height/2
    await toque('touchStart',[{x,y}])
    await toque('touchMove',[{x:x+dx,y:y+dy}])
    await toque('touchEnd',[])
   }
   assert.deepEqual(await eventos(),[['keydown','KeyW'],['keydown','ShiftLeft'],['keyup','KeyW'],['keyup','ShiftLeft'],['mousedown',0],['mousemove',-149],['mouseup',0]])
   const yaw=await p.evaluate(()=>lab.ctrl.player.yaw)
   await toque('touchStart',[{x:511,y:235}])
   await toque('touchMove',[{x:572,y:241}])
   await toque('touchEnd',[])
   assert.ok(await p.evaluate(()=>lab.ctrl.player.yaw)<yaw)
  }
  await p.evaluate(()=>{lab.ctx.enModal=true;lab.paso()})
  assert.equal(await on(),false)
  await p.evaluate(()=>{lab.ctx.enModal=false;lab.asignar.pausa(true);lab.paso()})
  assert.equal(await on(),false)
  await p.evaluate(()=>{lab.asignar.pausa(false);lab.asignar.salir();lab.paso()})
  assert.equal(await on(),false)
  assert.deepEqual(errores,[])
 }
 console.log('Acceso · Mando, teclas reasignadas, arrastre fijo y gestos táctiles verificados en Chromium.')
}finally{await b.close()}
