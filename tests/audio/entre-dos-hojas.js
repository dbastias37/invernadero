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
  let ctx,monitor,muestras=0
  window.AudioContext=class extends AudioContext{
   constructor(){super();ctx=this}
   createDynamicsCompressor(){
    const comp=super.createDynamicsCompressor()
    monitor=this.createAnalyser();comp.connect(monitor);return comp
   }
   createBuffer(n,l,fs){if(fs===24000)muestras++;return super.createBuffer(n,l,fs)}
  }
  const nivel=()=>{
   const datos=new Float32Array(monitor.fftSize)
   monitor.getFloatTimeDomainData(datos)
   return Math.max(...datos.map(Math.abs))
  }
  const m=disco.crearMusica()
  m.ajustar({musica:.65,ambiente:0,efectos:0})
  m.iniciar()
  await ctx.resume();await espera(425)
  const inicio=m.pista,volumen=nivel()
  m.modo('juego');m.escena(12,{abierta:true},null,0,.9)
  m.zona('invernadero')
  await espera(1100);m.escena(16,{},null,0,.9)
  const continuo=m.pista===inicio
  const titulos=[]
  for(let i=0;i<disco.canciones.length;i++){
   m.ajustar({banda:i})
   await espera(530)
   const pico=nivel()
   if(!(pico>.001&&pico<1))throw Error('Nivel inesperado en '+m.pista+' · '+pico)
   titulos.push(m.pista)
  }
  m.modo('pausa');m.modo('juego')
  m.ajustar({banda:'auto'})
  const respeta=m.indice===disco.canciones.length-1
  m.ajustar({banda:0})
  m.escena(23,{abierta:false},null,0,0)
  await espera(400)
  const manual=m.indice
  m.ajustar({banda:'auto'})
  await espera(3150)
  const noche=m.indice
  m.escena(7.1,{abierta:false},null,0,0)
  await espera(4750)
  const dia=m.indice
  m.ajustar({banda:'clasica'})
  const clasica=m.pista
  m.ajustar({banda:0})
  await espera(680)
  const vuelta=nivel()
  m.ajustar({musica:0})
  await espera(320)
  const silencio=nivel()
  m.destruir()
  return {manual,noche,dia,continuo,volumen,vuelta,titulos,esperados:disco.canciones.map(c=>c.nombre),silencio,muestras,respeta,clasica}
 })
 assert.deepEqual(errores,[])
 assert.deepEqual(datos.titulos,datos.esperados)
 assert.equal(datos.clasica,'Lunes, 9:03')
 assert.ok(datos.continuo&&datos.respeta)
 assert.ok(datos.volumen>0&&datos.volumen<1&&datos.vuelta>0&&datos.vuelta<1)
 assert.ok(datos.silencio<.0001)
 assert.ok(datos.muestras>0&&datos.muestras<120)
 assert.equal(datos.manual,0)
 assert.equal(datos.noche,11)
 assert.ok(datos.dia>=0&&datos.dia<11)
 console.log('14 temas, mezcla, selección y pausa sin red',datos)
}finally{await b.close()}
