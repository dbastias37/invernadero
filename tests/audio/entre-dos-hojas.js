// BROWSER=/ruta/chromium node tests/audio/entre-dos-hojas.js
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {outputFiles}=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
 import {crearMusica} from './src/musica.js'
 import {canciones} from './src/audio/canciones.js'
 window.disco={crearMusica,canciones}
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
try{
 const p=await b.newPage({offline:true}),errores=[]
 p.on('pageerror',e=>errores.push(e.message))
 await p.setContent('<aside id="vozVecinal" hidden></aside><aside class="cata-tel" hidden></aside>')
 await p.addScriptTag({content:outputFiles[0].text})
 const datos=await p.evaluate(async()=>{
  const espera=ms=>new Promise(r=>setTimeout(r,ms))
  let ctx,monitor,muestras=0,fallos=0,fuentes=0
  window.OfflineAudioContext=class extends OfflineAudioContext{
   decodeAudioData(datos,ok,fallo){
    return super.decodeAudioData(datos,b=>{
     if(b.sampleRate===24000&&b.duration>0)muestras++
     ok(b)
    },e=>{fallos++;fallo(e)})
   }
  }
  window.AudioContext=class extends AudioContext{
   constructor(){super();ctx=this}
   createDynamicsCompressor(){
    const comp=super.createDynamicsCompressor()
    monitor=this.createAnalyser();comp.connect(monitor);return comp
   }
   createBufferSource(){
    const fuente=super.createBufferSource()
    const iniciar=fuente.start.bind(fuente)
    fuente.start=(...a)=>{
     if(fuente.buffer?.sampleRate===24000&&fuente.buffer.duration>5)fuentes++
     return iniciar(...a)
    }
    return fuente
   }
  }
  const nivel=()=>{
   const datos=new Float32Array(monitor.fftSize)
   monitor.getFloatTimeDomainData(datos)
   return Math.max(...datos.map(Math.abs))
  }
  const m=disco.crearMusica()
  m.ajustar({musica:.65,ambiente:0,efectos:0})
  m.iniciar()
  await ctx.resume();await espera(1250)
  const inicio=m.pista,volumen=nivel()
  m.modo('juego');m.escena(12,{abierta:true},null,0,.9)
  m.zona('invernadero')
  await espera(1100);m.escena(16,{},null,0,.9)
  const continuo=m.pista===inicio
  const titulos=[]
  for(let i=0;i<disco.canciones.length;i++){
   m.ajustar({banda:i})
   await espera(390)
   titulos.push(m.pista)
  }
  m.modo('pausa');m.modo('juego')
  m.ajustar({banda:'auto'})
  const respeta=m.indice===disco.canciones.length-1
  m.ajustar({banda:'clasica'})
  const clasica=m.pista
  m.ajustar({banda:0})
  await espera(680)
  const vuelta=nivel()
  m.ajustar({musica:0})
  await espera(320)
  const silencio=nivel()
  m.destruir()
  return {continuo,volumen,vuelta,titulos,esperados:disco.canciones.map(c=>c.nombre),silencio,muestras,fallos,fuentes,respeta,clasica}
 })
 assert.deepEqual(errores,[])
 assert.deepEqual(datos.titulos,datos.esperados)
 assert.equal(datos.clasica,'Lunes, 9:03')
 assert.ok(datos.continuo&&datos.respeta)
 assert.ok(datos.volumen>0&&datos.volumen<1&&datos.vuelta>0&&datos.vuelta<1)
 assert.ok(datos.silencio<.0001)
 assert.equal(datos.fallos,0)
 assert.ok(datos.fuentes>0&&datos.muestras>=13&&datos.muestras<100)
 console.log('17 temas, mezcla, selección y pausa sin red',datos)
}finally{await b.close()}
