import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1010,height:720}})
const errores=[]
p.on('pageerror',e=>errores.push(e.message))
p.on('console',e=>{if(e.type()==='error')errores.push(e.text().slice(0,190))})
p.on('dialog',async d=>{errores.push(d.message());await d.dismiss()})
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Acceso externo')})
await p.goto(pathToFileURL(resolve('dist/Invernadero_02D_test.html')).href)
await p.waitForFunction(()=>window.lab?.active)
if(process.env.CUADERNO){
 await p.setInputFiles('#file',process.env.CUADERNO)
 await p.waitForFunction(()=>document.querySelector('#foto img').naturalWidth>0)
}
const datos=await p.evaluate(async()=>{
 const {clips,cargar,ir,camera,dibujar,actor,render,scene}=lab
 const require=(v,k)=>{if(!v)throw Error(k)}
 render.setPixelRatio(.4);render.setSize(570,360,false)
 let vistas=0,poses=0
 for(const [i,c] of clips.entries()){
  await cargar(i,false)
  const obj=lab.active.datos
  for(const s of [.88,1.12]){
   document.querySelector('#size').value=s
   for(const t of new Set([0,...c.pasos,...c.efectos.map(x=>x[0]),c.ms])){
    ir(t);const h=dibujar(false)
    for(const mano of h)if(mano)require(mano.v.toArray().every(Number.isFinite),c.id)
    for(const l of actor.limbs){
     require(Math.abs(l.upper.scale.y-.322)<.001&&Math.abs(l.lower.scale.y-.302)<.001,'IK '+c.id)
    }
    poses++
   }
   ir(c.efectos.at(-1)?.[0]??c.ms*.5)
   let firma
   for(let v of [1,2]){
    camera(v);dibujar();vistas++
    const a=JSON.stringify([lab.seq.indice,actor.limbs.map(l=>l.h.root.matrixWorld.elements),obj.semilla?.position,obj.raiz?.position])
    if(firma)require(firma===a,'Desfase '+c.id)
    firma=a
    require(render.info.render.triangles>1000,c.id)
   }
   if(c.id==='palanca'){
    ir(0);dibujar(false)
    const punta=obj.pala.localToWorld(obj.pala.position.clone().set(.21,.016,0))
    const inicio=obj.raiz.position.y
    require(punta.y<.084&&inicio<=.084,'Palanca descubierta al iniciar')
    ir(c.ms);dibujar(false)
    require(obj.raiz.position.y>inicio+.15,'Cepellón sin extraer')
   }
   if(['sacar','recoger','caida','distribuir','vaciar'].includes(c.id)){
    ir(({sacar:650,recoger:580,caida:710,distribuir:960,vaciar:580})[c.id])
    dibujar(false)
    const normal=obj.pala.position.clone().set(0,1,0).applyQuaternion(obj.pala.quaternion)
    require(normal.x<0,'Giro hacia fuera '+c.id)
   }
   if(c.id==='pulverizar'){
    const angle=obj.gatillo.rotation.z
    ir(c.ms);dibujar(false);require(obj.gatillo.rotation.z>angle+.4,'Retorno gatillo')
   }
   if(c.id==='regar'){
    ir(590);dibujar(false);require(obj.gotas.some(p=>p.visible),'Falta agua')
    lab.seq.cancelar();dibujar(false);require(!obj.gotas.some(p=>p.visible),'Riego interrumpido')
   }
  }
 }
 camera(3);dibujar()
 return {vistas,poses}
})
console.log(datos)
await p.setViewportSize({width:393,height:820})
await p.evaluate(async()=>{await lab.cargar(25,false);document.querySelector('#mini').click()})
await p.waitForFunction(()=>window.lab?.active?.datos.semilla?.scale.x<.00012)
await p.evaluate(()=>{lab.ir(448);lab.camera(1);document.querySelector('#lupa').click();lab.dibujar()})
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
assert.deepEqual(errores,[])
console.log('Sin errores de navegador ni solicitudes externas')
}finally{await b.close()}
