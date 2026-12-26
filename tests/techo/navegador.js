// Ejecutar después de node build.js --test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:960,height:600},offline:true})
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errores.push(m.text())}})
 p.setDefaultTimeout(60000)
 await p.addInitScript(e=>{
  localStorage.setItem('invernadero.campana.v1',JSON.stringify(e.estado))
  localStorage.setItem('invernadero.segunda-hoja.local.'+e.estado.campana.id,JSON.stringify(e.planos.hoja))
  localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:60,teclas:{},quieto:false}))
  requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab)
 const listo=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await listo();await p.locator('[data-id=campanas]').click();await p.locator('[data-id=espacio1]').click();await listo()
 await p.waitForFunction(()=>lab.mundo.activo)
 const foto=async nombre=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+nombre+'.png'})}
 const tecla=k=>p.keyboard.press(k)
 const dibujar=dt=>p.evaluate(dt=>{
  const {draw,hud,juego,clock,mundo}=lab
  draw(dt);hud.paso(juego.leer(),clock,false,mundo.pista());hud.visible(true)
  return mundo.pista()
 },dt)
 const info=()=>p.evaluate(()=>{
  const {lluvia,mundo,juego,ctrl,camera}=lab
  return {techo:lluvia.techo,recoge:lluvia.recoge(),agua:juego.leer().vivero.medio.agua.balde,
   moviendo:ctrl.moving?.id,elevacion:camera.position.y,pista:mundo.pista(),util:mundo.ctx.util}
 })
 // En tormenta la hoja abierta cruza x=8.405 sin mojarse. El testero
 // y los faldones siguen recibiendo la lluvia y la misma luz del día.
 const vidrio=await p.evaluate(()=>{
  const {clock,ctrl,building,lluvia,juego}=lab
  const puerta=building.leaves.find(l=>l.door==='servicio')
  const hoja=puerta.leaf.getObjectByName('Vidrio de la hoja')
  const testero=building.g.getObjectByName('Testero · vidrio 1')
  const techo=building.g.getObjectByName('Faldón norte')
  clock.ensayoClima='tormenta';lluvia.paso(juego.leer(),0)
  const humedad=[]
  for(const apertura of [1,0]){
   ctrl.actuators.servicio.target=apertura
   for(let i=0;i<90;i++){
    ctrl.step()
    humedad.push(hoja.material.uniforms.lluvia.value)
   }
  }
  return [Math.max(...humedad),testero.material.uniforms.lluvia.value,techo.material.uniforms.lluvia.value,
   hoja.material.uniforms.day===testero.material.uniforms.day]
 })
 assert.deepEqual(vidrio,[0,1,1,true])
 await p.evaluate(()=>{
  const {clock,draw,ctrl,objects,lluvia,mundo}=lab
  clock.ensayoClima='lluvia';draw(.1)
  const {x,z,a}=lluvia.techo.punto
  Object.assign(ctrl.player,{x:x+1.55*Math.sin(a),z:z+1.55*Math.cos(a)})
  mundo.ctx.mirar(x,0,z)
  ctrl.begin(objects.get('balde'))
 })
 console.log('Balde',await dibujar(.1))
 await tecla('e')
 await dibujar(2)
 const ini=await info()
 console.log(ini)
 assert.equal(ini.recoge,true)
 assert.equal(ini.agua,250)
 await dibujar(78)
 assert.equal((await info()).agua,10000)
 await dibujar(4)
 const lleno=await info()
 assert.ok(lleno.techo.charco>0)
 assert.equal(lleno.agua,10000)
 assert.deepEqual(lleno.techo.punto,ini.techo.punto)
 await foto('rebose')
 await p.evaluate(()=>{
  const {objects,ctrl,mundo,lluvia}=lab
  const {x,z,a}=lluvia.techo.punto
  ctrl.begin(objects.get('balde'))
  mundo.ctx.mirar(x-.87*Math.cos(a),0,z+.87*Math.sin(a))
 })
 await tecla('e')
 console.log('Retirar',await info())
 assert.equal((await info()).moviendo,undefined)
 await p.evaluate(()=>{
  const {x,z}=lab.lluvia.techo.punto
  lab.mundo.ctx.mirar(x,0,z)
  lab.mundo.techo.implementos()[0][3]()
 })
 console.log('Desplegar',await dibujar(.1))
 await tecla('ArrowDown');await dibujar(0)
 assert.ok(await p.evaluate(()=>lab.mundo.techo.previa.n<lab.mundo.techo.previa.ideal))
 await tecla('ArrowUp');await tecla('e')
 console.log('Escalera',await dibujar(.5))
 assert.ok(await p.evaluate(()=>!!lab.mundo.techo.l))
 await p.evaluate(()=>{
  const {x,z,a}=lab.lluvia.techo.punto
  Object.assign(lab.ctrl.player,{x:x+2.55*Math.sin(a)-1.75*Math.cos(a),z:z+2.55*Math.cos(a)+1.75*Math.sin(a)})
  lab.mundo.ctx.mirar(x,1.5,z)
 })
 await dibujar(0);await foto('escalera')
 for(const lado of [-1,1]){
  // Probar un acceso de pie y el otro desde la postura baja.
  if(lado===1){
   await tecla('c')
   await p.evaluate(()=>{for(let i=0;i<20;i++)lab.ctrl.step()})
  }
  await p.evaluate(lado=>{
   const {x,z,a,base}=lab.mundo.techo.l
   Object.assign(lab.ctrl.player,{x:x+lado*(base+.47)*Math.sin(a),z:z+lado*(base+.47)*Math.cos(a)})
   lab.mundo.ctx.mirar(x,1.42,z)
  },lado)
  await tecla('e')
  console.log('Subir',await dibujar(3))
  assert.ok((await info()).elevacion>2.3)
  if(lado===1){
   await tecla('c')
   assert.equal(await p.evaluate(()=>lab.ctrl.player.agachado),true)
   await tecla('g');await dibujar(0)
   console.log('Pistola',await info())
   await foto('pistola')
   const curva=await p.evaluate(()=>{
    const {lluvia,camera}=lab
    const m=lluvia.junta.getObjectByName('Fisura del vidrio')
    return m.geometry.parameters.path.getSpacedPoints(32).map(v=>{
     const {x,y}=m.localToWorld(v).project(camera)
     return [(1+x)*innerWidth/2,(1-y)*innerHeight/2]
    })
   })
   const mover=i=>p.mouse.move(...curva[i])
   // Ni mantener apretado ni arrastrar en el vidrio sano sella la grieta.
   await mover(0);await p.mouse.down();await dibujar(4);await p.mouse.up()
   assert.equal((await info()).techo.sello,0)
   assert.equal((await info()).techo.trazo,undefined)
   await p.mouse.move(375,145);await p.mouse.down()
   await p.mouse.move(601,145);await p.mouse.up()
   assert.equal((await info()).techo.trazo,undefined)
   await mover(0);await p.mouse.down()
   for(let i=1;i<=12;i++)await mover(i)
   await dibujar(.85);await foto('silicona')
   await p.mouse.up()
   const parcial=(await info()).techo.trazo
   assert.match(parcial,/^1+0+$/)
   assert.equal(await p.evaluate(()=>lab.juego.leer().mundo.techo.trazo),parcial)
   // Empezar por el otro extremo sin pintar el hueco entre los arrastres.
   await mover(32);await p.mouse.down()
   for(let i=31;i>=22;i--)await mover(i)
   await p.mouse.up()
   assert.match((await info()).techo.trazo,/^1+0+1+$/)
   assert.equal((await info()).techo.sello,0)
   await mover(12);await p.mouse.down()
   for(let i=13;i<=22;i++)await mover(i)
   await p.mouse.up();await dibujar(.1);await foto('sellada')
   assert.equal((await info()).techo.trazo,undefined)
   assert.equal(await p.evaluate(()=>lab.lluvia.fuga.visible),false)
   assert.equal((await info()).techo.sello,6)
   assert.equal(await p.evaluate(()=>lab.juego.leer().mundo.techo.sello),6)
   assert.equal(await p.evaluate(()=>lab.juego.leer().vivero.medio.agua.balde),10000)
  }
  await tecla('e');await dibujar(3)
  assert.equal((await info()).elevacion,lado===1?1.02:1.62)
 }
 await tecla('x')
 assert.equal(await p.evaluate(()=>lab.mundo.techo.l),null)
 const [protegido,septima]=await p.evaluate(()=>{
  const {lluvia,clock,juego,mundo}=lab
  const lluviaActiva=tipo=>{clock.ensayoClima=tipo;lluvia.paso(juego.leer(),.5);return lluvia.fuga.visible}
  lluviaActiva('sol')
  const activas=[]
  for(let i=0;i<6;i++){
   activas.push(lluviaActiva('lluvia'),lluviaActiva('tormenta'))
   lluviaActiva('sol')
  }
  return [activas.some(Boolean),lluviaActiva('lluvia')]
 })
 assert.equal(protegido,false);assert.equal(septima,true)
 assert.deepEqual(errores,[])
 console.log('Balde, rebose, doble acceso, reparación y desgaste OK')
}finally{await b.close()}
