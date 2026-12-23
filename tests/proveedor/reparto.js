import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:680}}),errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   estado.vivero.restosOrganicos=1
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 p.setDefaultTimeout(90000)
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await espera();await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()});await espera()

 const r=await p.evaluate(()=>{
  const {mundo,ctrl,juego,scene,barrio}=lab,{ctx,reparto}=mundo
  const fases=new Set(),preguntas=[]
  const mirar=(x,z,a,y,b)=>{
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(a,y,b);ctrl.update();scene.updateMatrixWorld(true);mundo.paso(0)
  }
  function paso(){
   barrio.paso(.08,juego.leer())
   reparto.paso(.08)
   const v=reparto.viaje
   if(v)fases.add(v.fase)
  }
  const compra=juego.accion('encargarInsumos',{revision:juego.leer().revision,lineas:[
   {id:'compostera',precio:42990},{id:'discos',precio:3000},{id:'adorno',precio:5490}]})
  if(!compra.ok)throw Error(compra.mensaje)
  ctx.viveroAccion({tipo:'tiempo',segundos:180})
  mirar(-2.62,4,-5.1,1,4.55)
  for(let i=0;i<180&&reparto.viaje?.fase!=='abrir';i++)paso()
  const v=reparto.viaje
  function tecla(k){
   if(!mundo.tecla(k,{}))throw Error(k+' sin foco · '+mundo.pista().texto)
   mundo.paso(0)
   preguntas.push(mundo.pista().texto)
  }
  mirar(-2.62,4,v.nodo.position.x,1,v.nodo.position.z)
  tecla('KeyE');tecla('KeyQ')
  if(reparto.dialogo)throw Error('No retomó la marcha')
  paso();tecla('KeyE');tecla('KeyE')
  mirar(-2.4,4.2,-2,0,4.8)
  tecla('KeyE')
  if(reparto.dialogo!=='sitio')throw Error('Aceptó bloquear la entrada')
  mirar(-2.5,4.25,-2,0,2.3)
  tecla('KeyE')
  if(reparto.dialogo)throw Error('No aceptó el punto libre · '+preguntas)
  const objetivos=juego.leer().reparto.destinos
  for(let i=0;i<1950&&!juego.leer().reparto.fin;i++)paso()
  const e=juego.leer()
  if(!e.reparto.fin)throw Error(JSON.stringify([v.aviso,v.fase,v.nodo.position,e.reparto,barrio.transeuntes]))
  return {preguntas,fases:[...fases],objetivos,suelos:e.envios.slice(-3).map(q=>q.suelo)}
 })
 assert.match(r.preguntas[0],/No, gracias/)
 assert.equal(r.suelos.length,3)
 assert.equal(r.suelos[0].x,-2)
 assert.ok(Math.abs(r.suelos[0].z-2.3)<.01)
 for(const [i,q] of r.suelos.entries())assert.deepEqual([q.x,q.z],[r.objetivos[i].x,r.objetivos[i].z])
 for(const f of ['llegar','bajar','abrir','recoger','llevar','apoyar','volver','cerrar','subir','partir'])assert.ok(r.fases.includes(f),f)
 assert.deepEqual(errores,[])
 console.log('Q-Express · Diálogo, rechazo, entrada protegida, tres bultos en el sitio elegido y salida OK')
}finally{await b.close()}
