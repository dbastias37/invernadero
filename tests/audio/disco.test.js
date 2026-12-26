import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canciones} from '../../src/audio/canciones.js'
import {interpretar,ppq} from '../../src/audio/arreglos.js'
import {seleccion,siguiente,sugerir} from '../../src/audio/disco.js'
import {midi} from '../../scripts/midi.js'

test('Entre dos hojas · diecisiete interpretaciones de cuatro minutos y once partes editables',()=>{
 assert.equal(new Set(canciones.map(c=>c.nombre)).size,17)
 for(const [i,c] of canciones.entries()){
  const obra=interpretar(i)
  assert.equal(obra.segundos,240)
  assert.equal(obra.pistas.length,11)
  assert.ok(obra.compases.some(b=>b.letra==='c'))
  assert.ok(obra.compases.every(b=>b.melodia.every(([j,n,l])=>j+l<=b.metro)))
  for(const p of obra.pistas){
   const fin=new Map()
   assert.ok(p.notas.length>0,c.nombre+' '+p.rol)
   for(const [t,n,d,v] of p.notas){
    assert.ok([t,n,d,v].every(Number.isInteger))
    assert.ok(t>=0&&t+d<=obra.tick&&d>0&&v>0&&v<128&&n>=0&&n<128)
    assert.ok((fin.get(n)??0)<=t)
    fin.set(n,t+d)
   }
  }
  const datos=midi(obra)
  assert.equal(datos.toString('ascii',0,4),'MThd')
  assert.equal(datos.readUInt16BE(8),1)
  assert.equal(datos.readUInt16BE(10),12)
  assert.equal(datos.readUInt16BE(12),ppq)
  assert.ok(datos.equals(midi(interpretar(i))))
  for(let j=0;j<11;j++){
   const parte=midi(obra,j)
   assert.equal(parte.readUInt16BE(8),0)
   assert.equal(parte.readUInt16BE(10),1)
   assert.equal(parte.readUInt32BE(18),parte.length-22)
  }
 }
})

test('La escena sugiere sin repetir ninguna canción antes de terminar el ciclo',()=>{
 assert.equal(seleccion(0),0)
 assert.equal(seleccion('clasica'),'clasica')
 for(const v of [null,{},-1,canciones.length,2.3,'3',undefined])assert.equal(seleccion(v),'auto')
 assert.equal(sugerir(15,'invernadero',false,1,false),1)
 assert.equal(sugerir(23,'salon',true,0,false),8)
 assert.equal(seleccion(16),16)
 assert.equal(sugerir(23,'salon',false,1,false),16)
 assert.equal(sugerir(11.25,'salon',true,0,false),14)
 assert.equal(sugerir(14.5,'invernadero',true,0,false),11)
 const sonaron=new Set()
 let actual=-1
 for(let j=0;j<3*canciones.length;j++){
  const indice=siguiente(sonaron,actual,j<canciones.length?0:j<2*canciones.length?6:null)
  assert.notEqual(indice,actual)
  assert.equal(sonaron.size,j%canciones.length+1)
  assert.ok(indice>=0&&indice<canciones.length)
  actual=indice
 }
})
