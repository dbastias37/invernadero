import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href)
 await p.waitForFunction(()=>!!window.banco)
 const result=await p.evaluate(async()=>{
  const {arte,fichas,ficha}=window.banco
  let n=0,sobres=0
  for(const e of fichas){
   for(let lod of [0,1,2])for(let pose=0;pose<=8;pose++){
    const ob=await arte.instanciar(ficha('planta.'+e.id,{pose,lod}))
    const info=ob.medir()
    if(!info.medidas.every(Number.isFinite)||!info.triangulos)throw Error(e.id+' '+pose)
    ob.destruir();n++
   }
   for(let l of ['temporada','seleccion']){
    const ob=await arte.instanciar(ficha('semilla.'+e.id+'.'+l))
    for(let abertura of [0,.5,1]){
     await ob.actualizar({abertura})
     const [x,y,z]=ob.medir().medidas
     if(Math.abs(x-.08)>.00001||!(z>=.010&&z<=.014)||y<.104||y>.111)throw Error('Medidas '+e.id)
    }
    ob.destruir();sobres++
   }
  }
  return {n,sobres}
 })
 console.log(result);assert.deepEqual(result,{n:189,sobres:14})
 for(let i of [0,1,2,3,4,5,6]){
  await p.click('#especie'+i)
  await p.click('#cosecha')
  assert.match(await p.textContent('#cosecha'),/1\//)
  await p.click('#reponer')
  assert.match(await p.textContent('#cosecha'),/0\//)
 }
 await p.click('#gestos');await p.selectOption('#clip','sobre')
 assert.equal(await p.locator('#fases button').count(),3)
 for(let t of [0,3.2,5.4,8])await p.evaluate(t=>window.banco.cambiarPose(t),t)
 assert.deepEqual(errors,[]);console.log('Siete ensayos de cosecha y apertura completados')
}finally{await browser.close()}
