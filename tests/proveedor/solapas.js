// node build.js --test && node tests/proveedor/solapas.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {formatos} from '../../src/proveedor/vereda.js'

const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await navegador.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:680}}),errores=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>errores.push(e.message))
 await p.addInitScript(({estado,planos})=>{
  estado.campana.envios=[0,Math.PI/2,Math.PI,-Math.PI/2].flatMap((a,i)=>
   ['discos','bandeja','tierra'].map((id,j)=>({
    numero:'prueba-'+i+'-'+j,paso:0,dia:4,llega:0,items:[{id,nombre:id,precio:1000,donde:'Repisa'}],
    suelo:{x:-1.1-j*1.16,z:[1,2.8,6.6,8.5][i],a}
   })))
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await espera()
 await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
 await espera()
 const total=await p.evaluate(formatos=>{
  const {mundo,ctrl,scene,camera,T,juego}=lab,{ctx,reparto}=mundo
  const pantalla=(o,x=0)=>o.localToWorld(new T.Vector3(x,0,0)).project(camera)
  let vistas=0
  for(const [i,q] of juego.leer().envios.entries()){
   const {x,z,a}=q.suelo,[w,,h]=formatos[i%3]
   const caja=scene.getObjectByName('Q-Express · '+q.numero)
   const cinta=caja.getObjectByName('Cinta Q-Express')
   const alas=[-1,1].map(s=>caja.getObjectByName('Solapa '+s))
   const envio=()=>juego.leer().envios[i]
   function comprobar(ok,mensaje){
    if(!ok)throw Error(q.numero+' · '+ctrl.player.yaw+' · '+mensaje)
   }
   function mirar(yaw){
    Object.assign(ctrl.player,{x:x+.87*Math.sin(yaw),z:z+.87*Math.cos(yaw),side:0,bob:0,flexion:i%2})
    ctx.mirar(x,h,z)
    scene.updateMatrixWorld(true)
    ctx.ray.setFromCamera({x:0,y:0},camera)
    const f=reparto.foco()
    comprobar(f?.id==='despacho-'+q.numero,'Foco incorrecto '+f?.id)
    return f
   }
   for(let j=0;j<8;j++){
    const f=mirar(a+j*Math.PI/4)
    f.gesto({dx:0,dy:46})
    const centro=pantalla(cinta.parent)
    const extremos=[pantalla(cinta,-w/2),pantalla(cinta,w/2)]
    comprobar(Math.abs(extremos[0].x-extremos[1].x)<1e-5,'Cinta horizontal o diagonal')
    comprobar(pantalla(cinta).y<centro.y,'El precinto se retira hacia arriba')
    f.soltar()
    comprobar(cinta.scale.x===1&&envio().paso===0,'Arrastre parcial')
    ctx.ray.ray.direction.set(0,1,0)
    reparto.foco()
    reparto.paso(.02)
    comprobar(cinta.parent.parent.rotation.y===0,'Se quedó girada al dejar de apuntar')
    vistas++
   }
   const vista=a+[-Math.PI/2,Math.PI/2,0,Math.PI/4][i%4]
   let f=mirar(vista)
   f.gesto({dx:0,dy:100});f.soltar()
   comprobar(envio().paso===1&&!cinta.parent.visible,'Retirar cinta')
   for(let j=0;j<2;j++){
    // En parte de las cajas el jugador pasa al otro extremo entre solapas.
    f=mirar(vista+(j&&i%2?Math.PI:0))
    const sentido=j?1:-1
    f.gesto({dx:-100*sentido,dy:0})
    comprobar(envio().paso===j+1,'Se aceptó el gesto inverso')
    f.gesto({dx:60*sentido,dy:0})
    const [izq,der]=alas.slice().sort((a,b)=>pantalla(a).x-pantalla(b).x)
    const parcial=Math.abs((j?der:izq).rotation.x)
    comprobar(parcial>0&&parcial<2.02,'Solapa invertida')
    comprobar(Math.abs((j?izq:der).rotation.x)===(j?2.02:0),'Se movió la otra solapa')
    f.gesto({dx:40*sentido,dy:0})
    comprobar(reparto.foco().movimiento==='soltar','Se necesita soltar entre dos gestos')
    f.soltar()
    comprobar(envio().paso===j+2,'Paso de apertura')
    comprobar(caja.rotation.y===a&&envio().suelo.a===a,'Se modificó la posición de entrega')
   }
   f=mirar(vista);f.gesto({dx:0,dy:-100});f.soltar()
   comprobar(envio().recibido&&envio().paso===4,'No se retiró el contenido')
  }
  return vistas
 },formatos)
 assert.equal(total,96)
 assert.deepEqual(errores,[])
 console.log('Q-Express · 96 vistas de la cinta, 12 aperturas completas, ambos lados y cambio de posición OK')
}finally{await navegador.close()}
