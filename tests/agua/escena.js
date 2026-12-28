// node build.js --test && BROWSER=/ruta/chromium node tests/agua/escena.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {salidaRegadera,anguloRoseta,roseta} from '../../src/agua/cotas-regadera.js'

const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:[
 '--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await navegador.newPage({offline:true,viewport:{width:720,height:405}})
 p.setDefaultTimeout(180000)
 const errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,400))})
 await p.addInitScript(()=>{
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.goto(pathToFileURL('dist/test.html').href,{waitUntil:'commit'})
 await p.waitForFunction(()=>window.lab)
 // Esperar la transición inicial para que draw() también simule la muñeca.
 await p.waitForSelector('#germinando',{state:'hidden'})
 const datos=await p.evaluate(({salidaRegadera,anguloRoseta,roseta})=>{
  const {juego,ctrl,mundo:m,objects,vivero,menu,T,scene,draw}=lab
  const ctx=m.ctx,huerto=m.huerto
  const verificar=(ok,txt)=>{if(!ok)throw Error(txt)}
  menu.ocultar()
  juego.accion('nueva',{espacio:1,nombre:'Estudio de agua',fuente:'jardin',fisica:true})
  ctrl.seleccionar(juego.leer().id);vivero.seleccionar(juego.leer());m.iniciar(null);m.prologo.cerrar()
  const accion=(tipo,datos={})=>{
   const r=ctx.viveroAccion({tipo,manual:tipo!=='regalo',...datos})
   verificar(r.ok,tipo+' '+r.mensaje)
  }
  Object.assign(ctx.datos.compras,{meson:1,bandeja:1,tierra:1})
  ctx.datos.prologo.instalado=true
  accion('regalo');m.prologo.recibir()
  accion('abrirSaco')
  for(const lugar of ['vivero-0','vivero-1','vivero-3']){
   accion('verterTierra',{lugar,ml:1000})
   accion('alisar',{lugar})
  }
  const nivel=id=>juego.leer().vivero.medio.agua[id]
  const herramienta=id=>{ctrl.cancel();ctrl.begin(objects.get(id))}
  function apuntar(id){
   const pila=id==='agua'
   const o=objects.get(id)
   const punto=o.node.localToWorld(new T.Vector3(0,pila?.8:.137,0))
   Object.assign(ctrl.player,pila?{x:11.7,z:6.23}:{x:10.08,z:5.76})
   ctx.mirar(punto.x,punto.y,punto.z)
   scene.updateMatrixWorld(true)
   ctrl.update();m.paso(.016)
  }
  function mantener(id,n){
   apuntar(id)
   const accion=id==='agua'?'llenarAgua':'verterAgua'
   const herramienta=ctrl.moving.id
   const antes=nivel(herramienta)
   let f
   for(let i=0;i<n;i++){
    ctrl.update();m.paso(.05)
    f=huerto.foco()
    verificar(f?.id?.startsWith(accion),id+' · '+f?.texto)
    f.gesto({inicio:!i,dt:.05,dx:0,dy:0})
   }
   const spray=objects.get('spray'),lavadero=objects.get('agua')
   if(id==='agua'){
    verificar(lavadero.llave.rotation.y<-.9,'La manilla no giró')
    verificar(ctrl.moving.node.parent.name==='Apoyo de recarga','Falta apoyo')
    if(herramienta==='spray')verificar(!spray.trigger.visible&&!spray.cabeza.visible,'Cabezal sin retirar')
   }
   draw(0)
   const puntos=scene.children.find(o=>o.name==='Agua · microgotas')
   const hilos=scene.children.find(o=>o.name==='Agua · filamentos')
   verificar(puntos?.visible&&hilos?.visible===(herramienta!=='spray'||id==='agua'),'Salida incorrecta')
   if(id==='agua'){
    const boca=lavadero.node.localToWorld(new T.Vector3(0,1.1565,-.035))
    verificar(hilos.material.uniforms.inicio.value.distanceTo(boca)<.0001,'Chorro fuera del caño')
   }
   if(herramienta==='regadera'&&id!=='agua'){
    const {eye}=ctrl.arms,u=hilos.material.uniforms
    const capturar=(v,camara)=>{v.project(camara);return new T.Vector2(v.x*360,v.y*202.5)}
    for(const [x,z] of roseta){
     const local=new T.Vector3(x*Math.cos(anguloRoseta),x*Math.sin(anguloRoseta),z)
     local.add(new T.Vector3(...salidaRegadera))
     const plato=capturar(ctrl.moving.node.localToWorld(local),eye)
     const hilo=capturar(u.inicio.value.clone().addScaledVector(u.lado.value,x).addScaledVector(u.fondo.value,z),lab.camera)
     verificar(plato.distanceTo(hilo)<1,'Hilo fuera del plato')
    }
   }
   f.soltar()
   if(id==='agua'){
    verificar(!hilos.visible,'Chorro tras cerrar la llave')
    for(let j=0;j<4;j++)m.paso(.05)
    verificar(lavadero.llave.rotation.y===0,'No se cerró la llave')
   }
   verificar(ctrl.moving.node.parent===ctrl.arms.spin&&ctrl.arms.scene.visible,'No volvió a la mano')
   verificar(spray.cabeza.visible&&spray.trigger.visible,'No se cerró la botella')
   return Math.abs(antes-nivel(herramienta))
  }
  herramienta('spray')
  const usado=mantener('vivero-3',14),carga=mantener('agua',8)
  verificar(usado>0&&carga>0&&nivel('spray')===1000-usado+carga,'Balance del atomizador')
  herramienta('regadera')
  const regadera=mantener('agua',8)
  verificar(regadera>0&&nivel('regadera')===regadera,'Recarga de regadera')
  accion('llenarAgua',{herramienta:'regadera',ml:410-regadera})
  const bajo=mantener('vivero-0',10)
  accion('llenarAgua',{herramienta:'regadera',ml:4000})
  const alto=mantener('vivero-1',10)
  verificar(alto>1.9*bajo,'El nivel no determina el caudal')
  herramienta('balde')
  const balde=mantener('agua',15)
  verificar(balde>0&&nivel('balde')===balde,'Recarga de balde')
  ctrl.cancel();m.paso(.05)
  verificar(!scene.children.some(o=>o.name.startsWith('Agua ·')&&o.visible),'Chorro tras cancelar')
  return {usado,carga,regadera,bajo,alto,balde}
 },{salidaRegadera,anguloRoseta,roseta})
 assert.deepEqual(errores,[])
 console.log('Riego en campaña · mililitros',datos)
}finally{await navegador.close()}
