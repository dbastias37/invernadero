import test from 'node:test'
import assert from 'node:assert/strict'
import {iniciar,abrir,agregar,tendencias,continuar,compatible,disponibles,siguienteDia,etapa} from '../../src/barrio/jornada.js'
import {porId} from '../../src/barrio/catalogo.js'

function muestra(sede){
 const s=iniciar(361,true)
 s.sede=sede;s.xp=570
 const r={lotes:0,huerta:0,balcon:0,regresos:0}
 for(let i=0;i<12;i++){
  s.foco=tendencias(s)
  abrir(s)
  for(;;){
   const q=s.actual,rasgos=q.id?porId[q.id].rasgos:q.rasgos
   assert.ok(q.n>=1&&q.n<=etapa(s).cantidad)
   assert.ok(disponibles(s).some(p=>compatible(p,q)&&p.precio*q.n<=q.tope))
   if(q.n>1)r.lotes++
   if(q.recuerdo)r.regresos++
   if(rasgos.includes('huerta')||rasgos.includes('fruta'))r.huerta++
   if(rasgos.includes('compacta')||rasgos.includes('colgante'))r.balcon++
   s.memoria[q.npc]=q.id||s.foco[0]
   if(siguienteDia(s))break
   s.fin={};continuar(s)
  }
 }
 return r
}

test('La feria favorece los lotes y la huerta. Pasaje Claro busca macetas de balcón',()=>{
 const plaza=muestra('placita'),pasaje=muestra('pasaje'),residencial=muestra('hoja')
 assert.ok(plaza.lotes>pasaje.lotes*2)
 assert.ok(plaza.huerta>residencial.huerta)
 assert.ok(pasaje.balcon>residencial.balcon)
 assert.ok(plaza.regresos>residencial.regresos)
 assert.deepEqual(residencial,muestra(undefined))
})
test('la primera visita de una sucursal puede comprar una sola planta expuesta',()=>{
 for(const sede of ['placita','pasaje']){
  const s=iniciar(51,true)
  s.sede=sede;s.xp=960
  const id=s.foco[1]
  agregar(s,id,1,100)
  abrir(s)
  assert.equal(s.actual.id,id)
  assert.equal(s.actual.n,1)
  const copia=structuredClone(s)
  for(const e of [copia,s]){e.fin={};continuar(e)}
  assert.deepEqual(copia.actual,s.actual)
 }
})
