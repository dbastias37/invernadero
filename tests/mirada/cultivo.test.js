import test from 'node:test'
import assert from 'node:assert/strict'
import {datosFicha,zonaVisible} from '../../src/mirada/cultivo.js'
import {porClave} from '../../src/vivero/catalogo.js'
import {nuevo} from '../../src/cuidados/ficha.js'

function ejemplo(){
 const clave='F001',e=porClave.get(clave)
 const p={id:1,clave,lugar:'sector-3',manual:true,edad:2.5,salud:82,agua:(e.humedad[0]+e.humedad[1])/2}
 p.cuidados={...nuevo(p),N:3,estres:15}
 return {s:{plantas:{[p.lugar]:p}},p,e}
}

test('La superficie visible decide la ficha, sin atravesar carteles ni maceteros',()=>{
 const planta={userData:{ejemplarId:10}},tierra={userData:{sustrato:true}}
 assert.equal(zonaVisible({userData:{},parent:planta}),'planta')
 assert.equal(zonaVisible(tierra),'tierra')
 assert.equal(zonaVisible({userData:{part:'maceta'}}),null)
 assert.equal(zonaVisible({userData:{}}),null)
 assert.equal(zonaVisible(),null)
})

test('La lectura separa los consejos de suelo y planta sin alterar el cultivo',()=>{
 const {s,p}=ejemplo(),antes=structuredClone(s)
 const f=datosFicha(s,p,p,'planta'),t=datosFicha(s,p,p,'tierra')
 assert.equal(f.valores.vida,82)
 assert.equal(f.valores.estres,15)
 assert.equal(f.actual,'Brote')
 assert.equal(f.siguiente,'Juvenil')
 assert.ok(f.segundos>0)
 assert.equal(f.consejo,undefined)
 assert.equal(t.consejo.producto,'N')
 assert.equal(t.valores.N,3)
 assert.equal(t.valores.agua,Math.round(p.agua))
 assert.deepEqual(s,antes)
})

test('El riego, la falta de luz y el trasplante cambian la cuenta de la etapa',()=>{
 const {s,p,e}=ejemplo()
 const ficha=()=>datosFicha(s,p,p,'planta')
 p.agua=e.humedad[0]
 assert.equal(ficha().estado,'detenida')
 assert.equal(datosFicha(s,p,p,'tierra').consejo.producto,'agua')
 p.agua=e.humedad[1]+1
 assert.equal(datosFicha(s,p,p,'tierra').riego,'No riegues más')
 p.agua=e.humedad[1]
 p.factorLuz=0
 assert.equal(ficha().segundos,null)
 p.factorLuz=1
 assert.ok(ficha().segundos>0)
 p.edad=3;p.lugar='celda-1'
 assert.equal(ficha().siguiente,null)
 assert.match(ficha().limite,/trasplantar/)
})
