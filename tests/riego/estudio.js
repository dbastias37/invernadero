// Primero generar el HTML con node scripts/estudio-riego.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1000,height:620}})
 const errores=[]
 p.on('pageerror',e=>errores.push(e.stack))
 p.on('console',e=>{if(e.type()==='error')errores.push(e.text())})
 await p.goto(pathToFileURL('jugar/Invernadero_Riego_3D.html').href)
 await p.waitForFunction(()=>document.querySelector('#salidas').textContent==='6 / 6')
 const resultados=await p.evaluate(async()=>{
  const $=x=>document.querySelector(x)
  const cambiar=(k,v)=>{
   const control=$('[name='+k+']')
   control.value=String(v)
   control.dispatchEvent(new Event('change',{bubbles:true}))
  }
  const ver=async(...botones)=>{
   for(const k of botones)$(k).click()
   await new Promise(requestAnimationFrame)
   return [$('#salidas').textContent,$('#activas').textContent,$('#litros').textContent]
  }
  const r={}
  r.basico=$('#programa').children.length
  r.una=await ver('#nada','#pines button')
  r.cerrada=await ver('#llave')
  r.despues=await ver('#noche')
  await ver('[data-n="2"]')
  cambiar('caudal',18)
  cambiar('aereo',0)
  r.hora=await ver('#hora')
  r.maceta=await ver('[data-s=maceta]')
  r.programa=[$('[name=caudal]').value,$('[name=aereo]').value]
  await ver('[data-n="3"]','[data-s=bancal]')
  cambiar('patron','lluvia')
  for(const v of ['equipo','boca','arriba','general'])await ver('[data-v='+v+']')
  r.automatico=await ver('#noche')
  r.humedad=Array.from(document.querySelectorAll('#filas strong.seco'),x=>x.textContent)
  return r
 })
 const r=resultados
 assert.equal(r.basico,0)
 assert.deepEqual(r.una.slice(0,2),['1 / 6','1'])
 assert.equal(r.cerrada[1],'0')
 assert.deepEqual(r.cerrada,r.despues)
 assert.equal(r.hora[1],'0')
 assert.deepEqual(r.maceta.slice(0,2),['1 / 1','1'])
 assert.deepEqual(r.programa,['18','0'])
 assert.deepEqual(r.humedad,[])
 assert.deepEqual(r.automatico.slice(0,2),['6 / 6','0'])
 await p.setViewportSize({width:390,height:844})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errores,[])
 console.log(r)
}finally{await b.close()}
