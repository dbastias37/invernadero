import test from 'node:test'
import assert from 'node:assert/strict'
import {pelota} from '../../src/amiga/pelota.js'

const aire={libre:()=>true}
test('El ovillo rebota, gira sin patinar y se detiene igual a 30, 60 y 120 Hz',()=>{
 const o=pelota()
 assert.equal(o.grupo.children.length,1)
 for(const fuerza of [.8,1.2,2]){
  let recorrido
  for(const fps of [30,60,120]){
   o.reiniciar({x:0,z:0});o.impulsar(0,fuerza)
   let i=0,altura=0
   while(i<3*fps&&o.rapidez){
    o.paso(1/fps,aire);i++
    altura=Math.max(altura,o.pos.y)
    assert.ok(o.pos.y>=o.radio)
   }
   assert.ok(altura>.07&&altura<.1)
   assert.ok(i/fps>=1.8&&i/fps<=2.5)
   assert.equal(o.pos.y,o.radio)
   assert.equal(o.rapidez,0)
   const q=o.grupo.children[0].quaternion
   assert.ok(Math.abs(q.x-Math.sin(o.pos.z/(2*o.radio)))<1e-7)
   recorrido??=o.pos.z
   assert.ok(Math.abs(o.pos.z-recorrido)<1e-8)
   const final=o.pos.z
   o.paso(1,aire)
   assert.equal(o.pos.z,final)
  }
 }
})
test('La lana rebota sin atravesar vitrinas giradas, pies ni comedero',()=>{
 const o=pelota(),mueble={libre:({x,z},r)=>x+z<.49-r*Math.SQRT2}
 for(const [mapa,gente,plato] of [[mueble,[]],[aire,[{x:0,z:.72}]],[aire,[],{x:0,z:.59}]]){
  o.reiniciar({x:0,z:0});o.impulsar(0,1.8)
  let pico=0
  for(let i=0;i<180;i++){
   o.paso(1/60,mapa,gente,plato)
   const normal=mapa===mueble?o.pos.x+o.pos.z:o.pos.z
   pico=Math.max(pico,normal)
   assert.ok(mapa.libre(o.pos,o.radio))
   assert.ok(normal<.45)
  }
  assert.ok(pico>.37)
  assert.ok((mapa===mueble?o.pos.x+o.pos.z:o.pos.z)<pico-.04)
  assert.equal(o.rapidez,0)
 }
})
test('Un pie puede mover el ovillo detenido y el reinicio borra su velocidad',()=>{
 const o=pelota()
 o.reiniciar({x:3,z:3})
 o.paso(1/60,aire,[{x:3,z:2.74}])
 assert.ok(o.pos.z>3.01&&o.rapidez>0)
 o.reiniciar({x:1,z:2})
 assert.deepEqual(o.pos.toArray(),[1,o.radio,2])
 assert.equal(o.rapidez,0)
})
