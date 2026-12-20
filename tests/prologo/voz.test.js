import assert from 'node:assert/strict'
import test from 'node:test'
import {crearVoz} from '../../src/prologo/voz.js'

test('Voz opcional de Cata · solo local, con volumen, silencio y cancelación',()=>{
 const g=globalThis,guardados=[g.speechSynthesis,g.SpeechSynthesisUtterance]
 let canceladas=0
 const frases=[],voces=[{lang:'es-CL',localService:false},{lang:'en',localService:true}]
 try{
  g.speechSynthesis={getVoices:()=>voces,speak:x=>frases.push(x),cancel:()=>canceladas++}
  g.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}
  const prefs={efectos:42,silencio:false}
  const voz=crearVoz({prefs})
  assert.equal(voz.disponible,false)
  assert.equal(voz.leer('Hola'),false)
  voces.push({lang:'es-MX',localService:true},{lang:'es-CL',localService:true})
  assert.equal(voz.leer('¿Cuántas patas tiene el mesón?'),true)
  assert.equal(frases[0].voice,voces[3])
  assert.equal(frases[0].volume,.42)
  voz.callar()
  assert.equal(canceladas,1)
  prefs.silencio=true
  assert.equal(voz.leer('En silencio'),false)
  assert.equal(frases.length,1)
 }finally{
  if(guardados[0])g.speechSynthesis=guardados[0]
  else delete g.speechSynthesis
  if(guardados[1])g.SpeechSynthesisUtterance=guardados[1]
  else delete g.SpeechSynthesisUtterance
 }
})
