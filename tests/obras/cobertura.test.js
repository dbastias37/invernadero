import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cobertura} from '../../src/obras/cobertura.js'

test('El apoyo del rodillo sin movimiento no pinta y repetir la misma pasada no suma',()=>{
 const m=cobertura(8,2)
 const a={x:2,y:0}, b={x:2,y:2}
 assert.equal(m.pasar(null,a,.25),0)
 assert.equal(m.pasar(a,a,.25),0)
 assert.ok(m.pasar(a,b,.25)>0)
 assert.equal(m.pasar(b,a,.25),0)
 assert.equal(m.porcentaje(),6)
})

test('Interpolar una pasada rápida cubre lo mismo que la pasada en diez tramos',()=>{
 const m=cobertura(3,2), n=cobertura(3,2)
 const punto=t=>({x:2.9*t+.1,y:1.95*t+.02})
 m.pasar(punto(0),punto(1),.2,.32)
 for(let i=0;i<10;i++)n.pasar(punto(i/10),punto((i+1)/10),.2,.32)
 assert.equal(m.guardar(),n.guardar())
})

test('Se completa al 98 % de la superficie válida, nunca al 97,9 %',()=>{
 const m=cobertura(10,1,()=>true,10)
 // 1000 celdas de las que 979 están pintadas
 const bits=new Uint8Array(125).fill(255,0,122)
 bits[122]=7
 m.cargar(btoa(String.fromCharCode(...bits)))
 assert.equal(m.porcentaje(),97)
 assert.equal(m.lista(),false)
 m.pasar({x:7.94,y:.95},{x:7.96,y:.95},.018)
 assert.equal(m.porcentaje(),100)
 assert.equal(m.guardar(),'1')
})

test('Cada cara del vidrio conserva su avance y excluye los marcos',()=>{
 const interior=cobertura(3,2,x=>x>1)
 const exterior=cobertura(3,2,x=>x>1)
 exterior.pasar({x:2,y:0},{x:2,y:2},.5)
 assert.equal(exterior.porcentaje(),50)
 assert.equal(interior.porcentaje(),0)
 const otra=cobertura(3,2,x=>x>1)
 otra.cargar(exterior.guardar())
 assert.deepEqual(otra.mascara,exterior.mascara)
 otra.pasar({x:2,y:0},{x:2,y:2},1)
 assert.equal(otra.lista(),true)
 assert.equal(exterior.lista(),false)
 assert.equal(cobertura(1,1,()=>false).lista(),true)
})

test('Rodillo suave conserva avance, bordes y partidas anteriores',()=>{
 const crear=()=>cobertura(8.184,1.855,undefined,32,96,true)
 const vieja=cobertura(8.184,1.855,undefined,32,96)
 const m=crear(),n=crear()
 const punto=i=>({x:.4+i*.09,y:.9+.6*Math.sin(i*.12)})
 for(let i=1;i<80;i++){
  const args=[punto(i-1),punto(i),.228,.194]
  assert.equal(m.pasar(...args),vieja.pasar(...args))
 }
 n.cargar(vieja.guardar())
 assert.deepEqual(n.mascara,m.mascara)
 assert.ok(m.borde.some(v=>v>100&&v<150))
 n.cargar(m.guardar())
 assert.deepEqual(n.borde,m.borde)
 assert.deepEqual(n.mascara,m.mascara)
 n.borrar()
 assert.equal(n.guardar(),'0')
 assert.ok(!n.borde.some(Boolean))
})
