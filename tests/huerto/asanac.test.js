import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {limitesVisibles} from '../../src/estudio/malla.js'
import {cajaAsanac,medidaTurba} from '../../src/huerto/asanac.js'
import {estadoTurba,nuevoMedio} from '../../src/huerto/medio.js'
import {nueva,operar} from '../../src/vivero/motor.js'

test('Asanac · las solapas se repliegan sin atravesar la mesa y se retira un disco por celda',()=>{
 const modelo=new Group(),caja=cajaAsanac(modelo)
 for(let n=0;n<=90;n++){
  caja.mostrar(n/30)
  const b=limitesVisibles(modelo)
  assert.ok(b.min.y>=-1e-6,'El cartón atravesó el apoyo en '+n)
  if(n%30===0){
   assert.ok(b.max.x<=medidaTurba.w/2&&b.min.x>=-medidaTurba.w/2)
   assert.ok(b.max.z<=medidaTurba.d/2&&b.min.z>=-medidaTurba.d/2)
   assert.ok(b.max.y<=medidaTurba.h)
  }
 }
 const pieza=modelo.getObjectByName('Discos de turba')
 for(let n=12;n>=0;n--){
  caja.mostrar(3,n)
  assert.equal(pieza.geometry.drawRange.count,pieza.geometry.index.count*n/12)
  assert.equal(pieza.visible,n>0)
 }
})
test('Asanac · docenas independientes, precinto obligatorio, reanudación y último disco',()=>{
 let s=nueva()
 const lugares=Array.from({length:12},(_,i)=>'celda-'+i)
 function ordenar(tipo,caja,paso,lugar=lugares[0],ok=true){
  const r=operar(s,{tipo,caja,paquetes:2,manual:true,paso,lugar},lugares)
  assert.equal(r.ok,ok,r.mensaje)
  if(!ok)assert.equal(r.s,s)
  s=structuredClone(r.s)
 }
 ordenar('abrirTurba',2,0,undefined,false)
 for(let p=0;p<3;p++){
  ordenar('ponerDisco',1,null,undefined,false)
  ordenar('abrirTurba',1,p)
  ordenar('abrirTurba',1,p,undefined,false)
 }
 ordenar('ponerDisco',0,null,undefined,false)
 for(const lugar of lugares)ordenar('ponerDisco',1,null,lugar)
 assert.equal(s.medio.discosUsados,12)
 assert.deepEqual(estadoTurba(s.medio,0),{paso:0,quedan:12})
 assert.deepEqual(estadoTurba(s.medio,1),{paso:3,quedan:0})
 delete s.medio.suelos[lugares[0]]
 ordenar('ponerDisco',1,null,undefined,false)
})
test('Asanac · migrar 15 discos usados conserva los nueve restantes y el pack nuevo llega sellado',()=>{
 const s={...nueva(),medio:{...nuevoMedio(),discosUsados:15}}
 const m=s.medio
 assert.equal(estadoTurba(m,0).quedan,0)
 assert.deepEqual(estadoTurba(m,1),{paso:3,quedan:9})
 const r=operar(s,{manual:true,tipo:'ponerDisco',lugar:'celda-0',caja:1,paquetes:3},['celda-0'])
 assert.ok(r.ok,r.mensaje)
 assert.equal(estadoTurba(r.s.medio,1).quedan,8)
 assert.deepEqual(estadoTurba(r.s.medio,2),{paso:0,quedan:12})
})
