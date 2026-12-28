// BROWSER=/tmp/chromium node tests/cuidados/escena.js
// Prueba de puntería y geometría de las herramientas, sin tocar dist.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const js=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {crearCuidados} from './src/cuidados/index.js'
import {avanzarCuidados,cuidar} from './src/cuidados/motor.js'
import {iniciarLlamado,estadoLlamado} from './src/agenda/vecinos.js'
import {nueva} from './src/vivero/motor.js'
import {nuevoMedio} from './src/huerto/medio.js'
const s=nueva()
s.riego=true;s.medio=nuevoMedio()
s.medio.suelos.greda={ml:1000,llano:true}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1.45,.01,50)
cam.position.set(19,1.62,8.95);cam.lookAt(19,.826,7.6)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(870,600)
document.body.append(renderer.domElement)
scene.background=new T.Color(0xeee0c8)
scene.add(new T.HemisphereLight(0xfffcf0,0xffeaab,2.55))
const dir=new T.DirectionalLight(0xffeccd,1.3)
dir.position.set(-2,2,3)
scene.add(dir)
const ctx={scene,camera:cam,ojo:new T.PerspectiveCamera(68,cam.aspect,.008,8),ray:new T.Raycaster(),ctrl:{},datos:{compras:{"salud.carro":1,"salud.goteo":1}},vivero:{lugares:{espacios:new Map()}},avisar(){},sonido(){},
 juego:{leer:()=>({vivero:s})},hit:()=>({}),huerto:{zona:()=>ctx.lugar},
 equipar(k,o){ctx.util=k;ctx.obj=o;return true},
 viveroAccion(orden){const r=cuidar(s,orden);if(r.error)throw Error(r.error);s.revision++;return {ok:true,mensaje:r.mensaje}}
}
const utiles=['N','P','K','micro','horquilla','sonda','aro','pulgon','acaros','oidio']
const destinos={rescate:[18.657,.838,7.85],aislado:[19,.838,7.85],lavar:[19.343,.838,7.85],bomba:[12.805,.485,7.426],greda:[22,.838,7.85]}
for(const [i,k] of utiles.entries())destinos[k]=[19+(i%5-2)*.219,i<5?1.313:1.009,i<5?7.33:7.56]
function apuntar(k){
 const r=ctx.ray.ray
 if(k==='bomba')r.origin.set(12.77,1.62,8.83)
 else r.origin.copy(cam.position)
 r.direction.set(...destinos[k]).sub(r.origin).normalize()
 ctx.lugar=k==='greda'?'greda':null
 cuidados.paso(.03)
 return cuidados.foco()
}
function equipar(k){
 const f=apuntar(k)
 if(!f?.usar)throw Error('Falta herramienta en '+k+' '+JSON.stringify(f))
 f.usar()
 if(ctx.util!=='cuidados-'+k)throw Error(ctx.util+' '+k)
}
function gesto(k,dx,dy){
 const f=apuntar(k)
 if(!f?.gesto)throw Error('Falta gesto en '+k+' '+JSON.stringify(f))
 for(let i=0;i<10;i++){f.gesto({dx:dx/10,dy:dy/10,dt:.01,inicio:i===0});cuidados.paso(.01)}
 f.soltar()
 for(let i=0;i<48;i++)cuidados.paso(.05)
}
const b=ctx.barrio={listo:true,cerca:()=>true,posicion:{x:5.7,z:4.8},
 mostrarRescate(id,visible){this.visible=visible},devolverRescate(p){this.visible=true}}
const cuidados=crearCuidados(ctx)
cuidados.iniciar()
renderer.render(scene,cam)
function mostrador(){
 const r=ctx.ray.ray
 r.origin.set(7,1.62,4.8);r.direction.set(5.7,1.22,4.8).sub(r.origin).normalize()
 cuidados.paso(.03)
 const f=cuidados.foco()
 if(!f?.usar)throw Error('Falta la entrega en el mesón '+f?.texto)
 f.usar()
}
function recibir(zona='rescate'){
 b.clienteId=s.vecinal.visita.id
 mostrador()
 if(ctx.util!=='cuidados-vecinal'||b.visible||s.vecinal.paciente)throw Error('No tomó la planta del vecino.')
 const bandeja=apuntar(zona)
 if(!bandeja?.usar)throw Error('Falta dejar la maceta. '+bandeja?.texto)
 bandeja.usar()
}
window.sinCarro=()=>{
 cuidados.salir()
 delete ctx.datos.compras['salud.carro']
 cuidados.iniciar()
 if(cuidados.implementos().length)throw Error('El carro no fue comprado.')
 const p=s.plantas.greda={id:31,lugar:'greda',clave:'F001',manual:true,edad:4,semillaVisual:16,agua:61}
 avanzarCuidados(s,{},1,10)
 const hierba=new T.Group()
 hierba.userData.altura=0
 ctx.vivero.mundo={vistos:new Map([['greda',{hierba}]])}
 const inicio=apuntar('greda')
 if(!inicio?.texto.includes('Arrancar'))throw Error('No se puede arrancar sin carro.')
 inicio.gesto({dy:-12})
 if(!(hierba.position.y>0))throw Error('El modelo debe acompañar el tirón.')
 inicio.soltar()
 if(!p.cuidados.maleza||hierba.position.y!==0)throw Error('Un tirón incompleto debe volver a la base.')
 gesto('greda',0,-38)
 if(p.cuidados.maleza||!p.cuidados.desmalezado)throw Error('No se pudo retirar la maleza a mano.')
 delete s.plantas.greda
 iniciarLlamado(s,1)
 if(apuntar('rescate')||cuidados.implementos().length||scene.getObjectByName('Carro de cuidados').visible)throw Error('Carro sin comprar.')
 ctx.datos.compras['salud.carro']=1
 if(cuidados.ejemplar()||apuntar('rescate')?.usar)throw Error('La bandeja debe esperar la visita.')
 recibir()
 const pista=apuntar('rescate')
 if(!pista?.texto.includes('sonda')||cuidados.ejemplar()?.caso!=='acaros')throw Error('Falta la guía de la bandeja.')
 renderer.render(scene,cam)
}
window.vecindario=()=>{
 const devolver=(zona='rescate')=>{
  const pista=apuntar(zona)
  if(!pista?.texto.includes('Llevar'))throw Error('Falta el alta. '+pista?.texto)
  pista.usar()
  mostrador()
 }
 equipar('sonda');gesto('rescate',0,100)
 equipar('aro');gesto('rescate',0,100)
 equipar('acaros');gesto('rescate',120,0)
 equipar('sonda')
 const pileta=apuntar('lavar')
 if(pileta.gesto||!pileta.usar)throw Error('La sonda no se puede lavar como rociador.')
 pileta.usar()
 if(ctx.util!=='cuidados-acaros')throw Error('No recuperó el rociador usado.')
 gesto('lavar',100,0)
 equipar('sonda');gesto('rescate',0,100);gesto('rescate',0,100)
 if(ctx.util)throw Error('La sonda debe volver al soporte tras el segundo control.')
 const retirar=apuntar('rescate')
 if(!retirar.usar||retirar.movimiento!=='arriba')throw Error('No se puede retirar el anillo desde la maceta.')
 retirar.usar()
 for(let i=0;i<25;i++)cuidados.paso(.05)
 devolver()
 cuidados.salir();cuidados.iniciar()
 for(const k of ['horquilla','N']){
  const zona=k==='horquilla'?'aislado':'rescate'
  recibir(zona)
  cuidados.salir();cuidados.iniciar()
  apuntar(zona)
  if(cuidados.ejemplar()?.id!==s.vecinal.paciente.id)throw Error('No se puede inspeccionar la maceta al recargar.')
  apuntar(zona==='aislado'?'rescate':'aislado')
  if(cuidados.ejemplar())throw Error('La maceta está en dos bandejas.')
  equipar('sonda');gesto(zona,0,100)
  equipar(k);gesto(zona,120,100)
  equipar('sonda');gesto(zona,0,100);devolver(zona)
 }
 cuidados.paso(.01)
 return {fin:estadoLlamado(s,1).terminado,visible:scene.getObjectByName('Carro de cuidados').visible,
  propietario:!!ctx.datos.compras['salud.carro'],guardadas:cuidados.implementos().length}
}
window.probar=()=>{
 const antes=s.saldo
 for(const k of utiles)equipar(k)
 equipar('sonda')
 gesto('rescate',0,100)
 if(!cuidados.rueda(100)||!cuidados.objetivo().includes('Nitrógeno'))throw Error('Falta la página de nutrientes.')
 if(!cuidados.rueda(100)||!cuidados.objetivo().includes('pH'))throw Error('Falta la página de sustrato.')
 equipar('aro')
 gesto('rescate',0,100)
 equipar('oidio')
 gesto('rescate',120,0)
 gesto('lavar',100,0)
 equipar('sonda')
 gesto('rescate',0,100)
 gesto('rescate',0,100)
 if(ctx.util)throw Error('El alta debe dejar las manos libres.')
 const parcial=apuntar('rescate')
 parcial.gesto({dx:0,dy:-27});cuidados.paso(.3);parcial.soltar()
 if(!s.cuidados.rescate.cuidados.barrera)throw Error('Un gesto corto retiró el anillo.')
 gesto('rescate',0,-100)
 ctx.equipar(null)
 equipar('rescate')
 gesto('greda',0,120)
 equipar('N')
 const dosis=apuntar('greda')
 dosis.gesto({dx:0,dy:42});cuidados.paso(.3);dosis.soltar()
 if(s.cuidados.stock.N!==12||ctx.obj.objeto.parent!==ctx.obj)throw Error('Cancelar perdió producto o el envase.')
 dosis.gesto({dx:0,dy:140});dosis.soltar()
 for(let i=0;i<22;i++)cuidados.paso(.05)
 if(s.cuidados.stock.N!==12||!scene.getObjectByName('Cuidados · Tierra removida').visible)throw Error('El vertido fue instantáneo.')
 for(let i=0;i<26;i++)cuidados.paso(.05)
 if(s.cuidados.stock.N!==11)throw Error('Una pasada debe gastar una sola dosis.')
 const g=new T.Group()
 g.add(new T.Group(),new T.Mesh(new T.SphereGeometry(.2),new T.MeshBasicMaterial()))
 ctx.vivero.mundo={vistos:new Map([['greda',{g}]])}
 ctx.vivero.lugares.nombre=k=>k
 ctx.guardar=()=>{}
 const p=s.plantas.greda
 p.agua=90;p.plaga=true
 equipar('sonda')
 gesto('greda',0,100)
 equipar('aro')
 gesto('greda',0,100)
 gesto('greda',0,-100)
 if(ctx.util!=='cuidados-traslado'||g.children[1].visible)throw Error('No levantó el cepellón.')
 gesto('aislado',0,100)
 if(ctx.datos.cuidados.observacion?.lugar!=='greda'||g.children[1].visible)throw Error('Se perdió el ejemplar en el traslado.')
 const carro=scene.getObjectByName('Carro de cuidados')
 ctx.ctrl.player={x:19,z:8.95,yaw:0}
 destinos.carro=[19,.4,7.9]
 equipar('carro')
 ctx.ctrl.player.z-=.7
 for(let i=0;i<20;i++)cuidados.paso(.02)
 for(let i=0;i<6;i++)cuidados.rueda(100)
 for(let i=0;i<35;i++)cuidados.paso(.02)
 cuidados.foco().usar()
 if(Math.abs(carro.rotation.y+Math.PI/2)>.001||Math.abs(carro.position.z-6.9)>.001||ctx.util)throw Error('No rodó o no giró')
 cuidados.salir();cuidados.iniciar()
 if(Math.abs(carro.rotation.y+Math.PI/2)>.001||Math.abs(carro.position.z-6.9)>.001)throw Error('No restauró el carro')
 cam.position.set(17.65,1.62,6.9)
 for(const [k,[x,y,z]] of Object.entries(destinos)){
  if(k==='greda'||k==='bomba')continue
  destinos[k]=[19-(z-7.6),y,6.9+x-19]
 }
 for(const k of utiles)if(k!=='aro')equipar(k)
 if(apuntar('aro').usar||carro.getObjectByName('Aislamiento').visible)throw Error('Apareció un segundo anillo durante el tratamiento.')
 if(g.children[1].visible)throw Error('Duplicó el cepellón al volver.')
 equipar('oidio')
 gesto('aislado',120,0)
 gesto('lavar',120,0)
 equipar('sonda')
 gesto('aislado',0,100)
 gesto('aislado',0,100)
 if(ctx.util)throw Error('La planta del cultivo requiere un segundo aro.')
 gesto('aislado',0,-100)
 if(p.cuarentena||!ctx.datos.cuidados.observacion?.alta)throw Error('Debe poder retirarse el anillo en la mesa.')
 cuidados.salir();cuidados.iniciar()
 gesto('aislado',0,-100)
 gesto('greda',0,100)
 if(!g.children[1].visible||ctx.datos.cuidados.observacion||p.cuarentena)throw Error('No volvió al cultivo.')
 gesto('bomba',180,0)
 cuidados.salir()
 return {aislado:s.aislamiento,rescate:s.plantas.greda?.clave,goteo:s.riego,costo:antes-s.saldo,n:s.cuidados.stock.N}
}
`},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:890,height:620},offline:true})
 const errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 await page.addScriptTag({content:js.outputFiles[0].text})
 assert.deepEqual(errores,[])
 if(process.env.CAPTURA)await page.screenshot({path:process.env.CAPTURA})
 const estado=await page.evaluate(()=>window.probar())
 assert.deepEqual(estado,{aislado:true,rescate:'O001',goteo:true,costo:0,n:11})
 console.log(estado)
 await page.reload()
 await page.addScriptTag({content:js.outputFiles[0].text})
 await page.evaluate(()=>window.sinCarro())
 if(process.env.CAPTURA_VECINAL)await page.screenshot({path:process.env.CAPTURA_VECINAL})
 const jornada=await page.evaluate(()=>window.vecindario())
 assert.deepEqual(jornada,{fin:true,visible:true,propietario:true,guardadas:10})
 assert.deepEqual(errores,[])
 console.log(jornada)
} finally {await browser.close()}
