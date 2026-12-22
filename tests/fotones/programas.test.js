import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo} from '../../src/vivero/catalogo.js'
import {programa,perfil,lectura,duracion} from '../../src/fotones/programas.js'
import {iluminar} from '../../src/cultivo/luz.js'
import {consumo,circuitos} from '../../src/fotones/motor.js'

const base={equipo:'panel',celdas:['a','b'],nivel:'normal',inicio:21,fin:4,altura:.9}
const papa={clave:'F019',edad:3}
test('El Herbario y la guía de la lámpara tienen un ciclo para cada especie',()=>{
 for(const {clave} of catalogo)for(const edad of [0,1,3,5,6]){
  const p=perfil({clave,edad})
  assert.ok(p.nombre&&p.consejo&&p.ideal>=1&&p.ideal<=24)
  assert.ok(['frio','calido','mixto'].includes(p.espectro))
 }
})
test('Un ciclo de baja potencia cruza medianoche y avisa al terminar. 24 horas no deja un hueco',()=>{
 const l=programa({...base,nivel:'baja'},{a:papa})
 assert.equal(lectura(l,23.5).restante,270)
 assert.equal(lectura(l,3.5).restante,30)
 assert.equal(lectura(l,4).estado,'Descanso')
 assert.equal(lectura(l,4).restante,17*60)
 assert.equal(lectura(l,21).restante,420)
 const continuo={...l,fin:l.inicio}
 for(let i=0;i<48;i++)assert.ok(lectura(continuo,i/2).on)
 assert.equal(lectura({...continuo,nivel:'apagada'},21).estado,'Apagado')
})
test('El LED recuerda los ciclos del notebook al pasar de vegetación a tuberización',()=>{
 const l={...base,plan:{2:{inicio:6,horas:16},4:{inicio:9,horas:12}}}
 const antes=programa(l,{b:papa}),despues=programa(l,{b:{...papa,edad:5}})
 assert.deepEqual([antes.espectro,antes.inicio,duracion(antes)],['frio',6,16])
 assert.deepEqual([despues.espectro,despues.inicio,duracion(despues)],['calido',9,12])
 assert.notEqual(antes.tono,despues.tono)
 assert.ok(consumo(antes)>consumo(despues))
 assert.equal(lectura(despues,12).estado,'Óptimo')
})
test('Compartir el panel permite detectar tanto especies distintas como ciclos incompatibles',()=>{
 const b={clave:'F030',edad:3},plantas={a:papa,b}
 const compatible=programa(base,plantas)
 assert.ok(compatible.distintas&&!compatible.mezcla)
 b.edad=6
 const conflicto=programa(base,plantas)
 assert.ok(conflicto.distintas&&conflicto.mezcla)
 assert.equal(lectura(conflicto,23).estado,'Conflicto')
 assert.equal(lectura(conflicto,10).estado,'Descanso')
})
test('El reflector depende de la ampolleta, cada salida tiene reloj y la pinza sirve a una sola maceta',()=>{
 const l={...base,equipo:'hps',ampolleta:'mh'}
 const lamparas={l,otro:{...l,celdas:['c'],inicio:6,fin:12},pinza:{...base,equipo:'pinza',celdas:['d'],altura:.44}}
 const red=()=>circuitos({lamparas},{a:papa,b:{...papa,edad:6}})
 const blanco=iluminar(red(),23,120)
 assert.deepEqual(Object.keys(blanco.porCelda),['a','b','d'])
 assert.ok(blanco.porCelda.a>blanco.porCelda.b)
 assert.ok(Math.abs(blanco.kWh-.124*.65)<1e-9)
 l.ampolleta='hps'
 const calido=iluminar(red(),23,120)
 assert.ok(calido.porCelda.a<calido.porCelda.b)
 assert.deepEqual(Object.keys(iluminar(red(),8,120).porCelda),['c'])
})
