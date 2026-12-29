// BROWSER=/ruta/chromium node tests/audio/navegador.js
import {build} from 'esbuild'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {outputFiles}=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
 import {crearMusica} from './src/musica.js'
 import {intervalo} from './src/audio/taller.js'
 window.invernadero={crearMusica,intervalo}
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
const p=await b.newPage({offline:true})
const errores=[]
p.on('pageerror',e=>errores.push(e.message))
try{
 await p.setContent('<aside id="vozVecinal" hidden></aside><aside class="cata-tel" hidden></aside>')
 await p.addScriptTag({content:outputFiles[0].text})
 const datos=await p.evaluate(async()=>{
  const espera=ms=>new Promise(r=>setTimeout(r,ms))
  let contexto,contador=0,analizador
  let decodificaciones=0
  const Audio=AudioContext
  window.AudioContext=class extends Audio{
   constructor(){super();contexto=this}
   createOscillator(){contador++;return super.createOscillator()}
   createBufferSource(){contador++;return super.createBufferSource()}
   createDynamicsCompressor(){
    const nodo=super.createDynamicsCompressor()
    analizador=this.createAnalyser()
    nodo.connect(analizador)
    return nodo
   }
   decodeAudioData(...args){
    decodificaciones++
    return super.decodeAudioData(...args)
   }
  }
  const nivel=()=>{
   const x=new Float32Array(analizador.fftSize)
   analizador.getFloatTimeDomainData(x)
   return Math.max(...x.map(Math.abs))
  }
  const m=invernadero.crearMusica(),mundo={ctx:{datos:{prologo:{correo:true}}},prologo:{}}
  m.ajustar({banda:'clasica',ambiente:0})
  m.iniciar()
  await contexto.resume();await espera(320)
  const pico=nivel(),pistas=[m.pista]
  m.modo('juego')
  const estado={restaurada:false,vivero:{plantas:{p:{edad:2}}},mercado:{actual:{recuerdo:true}}}
  for(const [z,h,abierta] of [['invernadero',11,false],['salon',12,false],['salon',13,true],['calle',22,true]]){
   m.zona(z)
   estado.abierta=abierta
   m.escena(h,estado,mundo,0)
   await espera(1120);m.escena(h,estado,mundo,1)
   pistas.push(m.pista)
   document.querySelector('.cata-tel').hidden=!abierta
   await espera(480)
   const amplitud=nivel()
   if(!(amplitud>.001&&amplitud<1))throw Error('Nivel inesperado en '+m.pista+' · '+amplitud)
  }
  const base=contador
  m.efecto.gesto('verterTierra-celda-0',null,0,0)
  const una=contador-base
  for(let i=0;i<80;i++)m.efecto.gesto('verterTierra-celda-0',null,0,0)
  m.efecto('hoja')
  const repetidas=contador-base
  for(const k of Object.keys(invernadero.intervalo))m.efecto(k)
  m.modo('pausa');m.modo('juego')
  m.ajustar({musica:0,ambiente:0,efectos:0})
  await espera(260)
  const silencio=nivel()
  m.destruir()
  return {pistas,pico,silencio,decodificaciones,una,repetidas}
 })
 assert.deepEqual(errores,[])
 assert.equal(datos.una,datos.repetidas)
 assert.ok(datos.una>0)
 assert.ok(datos.pico>0&&datos.pico<1)
 assert.ok(datos.silencio<.0001)
 assert.deepEqual(datos.pistas,['Lunes, 9:03','Dos hojas de verdad','La señora del vidrio','Déjame mirar otra vez','Luz de patio'])
 assert.equal(datos.decodificaciones,0)
 console.log(datos)
}finally{await b.close()}
