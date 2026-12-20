import test from 'node:test'
import assert from 'node:assert/strict'
import {especies,precioValido,leerPrecio,pesos,
 perfil,evaluar,pensamiento} from '../src/precios/mercado.js'


test('Precio en pesos enteros, sin decimales, campos vacíos ni aproximaciones',()=>{
 for(const n of [1,350,2190,15990,999999]){
  assert.ok(precioValido(n))
  assert.equal(leerPrecio(pesos(n)),n)
  assert.equal(leerPrecio(String(n)),n)
 }
 assert.equal(leerPrecio('  $ 3.790 '),3790)
 for(const s of ['',null,undefined,'$','0','-1','+25','1.5','21,90','2,190','3.00','1..200',
  '10 000','2e3','1000000','1.000.000','3000 CLP','NaN','Infinity'])assert.equal(leerPrecio(s),null)
 for(const n of [0,-1,3.14,NaN,Infinity,'2500',1e6,null])assert.equal(precioValido(n),false)
})

test('El presupuesto, la tolerancia y la preferencia cambian el juicio ante un mismo precio',()=>{
 const cliente=perfil(0),i=1
 assert.equal(especies[i].mercado,3490)
 for(const [precio,estado,compra] of [[3000,'oferta',true],[3490,'justo',true],[3700,'duda',true],
   [3990,'caro',false],[12000,'presupuesto',false]]){
  const d=evaluar(cliente,i,precio)
  assert.equal(d.estado,estado)
  assert.equal(d.compra,compra)
  assert.ok(pensamiento(cliente,d).trim())
 }
 assert.equal(evaluar(perfil(4),i,3700).compra,false)
 assert.equal(evaluar({...cliente,favorita:i},i,3900).compra,true)
 assert.equal(evaluar(cliente,i,3900).compra,false)
 assert.equal(evaluar(cliente,i,null),null)
 assert.equal(evaluar(cliente,303,1000),null)
})
