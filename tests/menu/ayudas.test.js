import test from 'node:test'
import assert from 'node:assert/strict'
import {atajos,instruccion} from '../../src/menu/ayudas.js'
import {raton,indicaciones} from '../../src/menu/raton.js'
import {orientacion,umbral,crearRumbo} from '../../src/menu/rumbo.js'

test('La guía usa teclas reales, sin intercambiar dos veces las de los planos',()=>{
 const tecla=k=>({KeyE:'R',KeyR:'E',KeyW:'Espacio'})[k]||k.slice(3)
 assert.equal(atajos('E instalar · R girar',tecla),'<kbd>R</kbd> instalar · <kbd>E</kbd> girar')
 assert.equal(atajos('E girar',tecla,true),'<kbd>E</kbd> girar')
 assert.match(atajos('WASD',tecla),/^<kbd>Espacio<\/kbd><kbd>A/)
 assert.equal(atajos('Q-Express <voz>',tecla),'Q-Express &lt;voz&gt;')
})
test('Cada gesto conserva una descripción y la dirección con el movimiento reducido',()=>{
 for(const [tipo,texto] of Object.entries(indicaciones)){
  const fijo=raton(true,tipo)
  assert.ok(fijo.includes('aria-label="'+texto+'"'))
  assert.ok(fijo.includes('data-gesto="'+tipo+'"'))
  assert.equal(fijo.replace('ratonGuia fijo','ratonGuia'),raton(false,tipo))
 }
 assert.equal(instruccion('Mantén clic · Pulverizar · 40 %','mantener'),'Pulverizar · 40 %')
 assert.equal(instruccion('Clic y arrastre hacia arriba · Sacar boleta de $2.290','arriba'),'Sacar boleta de $2.290')
})
test('Rumbo relativo a la cámara, incluso después de una vuelta completa',()=>{
 const p={x:1,z:5,yaw:2*Math.PI,pitch:0}
 assert.equal(orientacion(p,{x:5,z:5}).grados,90)
 assert.equal(orientacion(p,{x:-1,z:5}).grados,-90)
 assert.equal(orientacion(p,{x:1,z:9}).pista,'Da la vuelta')
 assert.equal(orientacion(p,{x:1,z:4,y:.3}).pista,'Baja la mirada')
 assert.equal(orientacion(p,{x:1,z:4,y:2.2}).pista,'Sube la mirada')
 assert.equal(orientacion({...p,flexion:1},{x:1,z:4,y:1.02}).pista,'Centra la mira')
})
test('De la vereda al invernadero y de regreso, cruzando una puerta a la vez',()=>{
 const a={calle:{target:false},servicio:{target:false}}
 const calle={x:-2,z:4.8},salon={x:3,z:4.8},fondo={x:12,z:8.6}
 assert.equal(umbral(calle,fondo,a).puerta,'calle')
 assert.equal(umbral(salon,fondo,a).puerta,'servicio')
 assert.equal(umbral(fondo,calle,a).puerta,'servicio')
 assert.equal(umbral(salon,calle,a).puerta,'calle')
 a.calle.target=true
 assert.ok(umbral(calle,fondo,a).x>0)
 assert.ok(umbral(salon,calle,a).x<0)
 assert.equal(umbral(fondo,{x:13,z:8},a),undefined)
})
test('El lavadero tiene prioridad al quedarse sin agua y el rumbo se oculta durante los gestos',()=>{
 const ctrl={player:{x:10,z:7,yaw:0,pitch:0},moving:{id:'spray'}}
 const guia=crearRumbo(ctrl,new Map(),{posicion:k=>k==='agua'?{x:11,z:7}:null})
 const e={vivero:{medio:{agua:{spray:0}}}}
 const tarea={actual:0,pasos:[{destino:{nombre:'Bancal',x:12,z:7}}]}
 assert.equal(guia(e,tarea,{}).metros,'1,0')
 assert.equal(guia(e,tarea,{movimiento:'mantener'}),undefined)
 e.vivero.medio.agua.spray=100
 assert.equal(guia(e,tarea,{}).nombre,'Bancal')
})
