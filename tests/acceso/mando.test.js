import test from 'node:test'
import assert from 'node:assert/strict'
import {leerMando} from '../../src/acceso.js'

const pad=(axes,...b)=>({axes,buttons:Array.from({length:17},(_,i)=>({pressed:b.includes(i),value:0}))})
test('Zona muerta y diagonales. Correr y trabajar no se excluyen',()=>{
 const libre=leerMando(pad([.12,-.16,.1,-.12]))
 assert.deepEqual([...libre.teclas],[])
 assert.equal(Math.abs(libre.u)+Math.abs(libre.v),0)
 const con=leerMando(pad([.55,-.61,1,-1],6,7))
 assert.ok(con.mano);assert.equal(con.u,1);assert.equal(con.v,-1)
 assert.deepEqual(con.teclas,new Set(['KeyD','KeyW','ShiftLeft']))
})
test('Botones de acción, diálogo, rueda, guía y pausa',()=>{
 for(const [i,k] of Object.entries({0:'KeyE',1:'KeyQ',2:'KeyR',3:'KeyT',8:'KeyM',9:'Escape',10:'ShiftLeft',12:'Digit2',13:'KeyH',14:'Digit1',15:'Digit3'})){
  assert.deepEqual([...leerMando(pad([],Number(i))).teclas],[k])
 }
 assert.equal(leerMando(pad([],4)).rueda,-1)
 assert.equal(leerMando(pad([],5)).rueda,1)
 assert.ok(leerMando(pad([],11)).alternar)
 const p=pad([]);p.buttons[7].value=.51
 assert.ok(leerMando(p).mano)
})
