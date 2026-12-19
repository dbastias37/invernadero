import {test} from 'node:test'
import assert from 'node:assert/strict'
import {clips,Secuencia} from '../../src/estudio/manos/motor.js'
import {clips as anteriores} from '../../src/estudio/gestos.js'
import {montaje} from '../../src/estudio/manos/acciones.js'
const clip=id=>clips.find(c=>c.id===id)
const ok=()=>({ok:true})
test('Conserva los 17 identificadores y sus modelos de origen',()=>{
 assert.equal(clips.length,41);assert.equal(new Set(clips.map(c=>c.id)).size,clips.length)
 for(const c of anteriores)assert.equal(clip(c.id).sku,c.sku)
 assert.deepEqual([...clip('cinta').efectos,...clip('caja').efectos].map(e=>e[1]),['cinta','exterior_1','exterior_2','interior_1','interior_2','papel'])
})
test('Mismos efectos y duración a 30, 60 y 120 Hz y con saltos grandes',()=>{
 for(const c of clips)for(const dt of [1000/30,1000/60,1000/120,735,6000]){
  const registro=[],a=new Secuencia(c,'test')
  for(let n=0;n<500&&!a.fin;n++)a.avanzar(dt,e=>{registro.push([a.t,e.tipo]);return ok()})
  assert.ok(a.fin,c.id);assert.ok(Math.abs(a.t-c.ms)<1e-6)
  assert.deepEqual(registro,c.efectos,c.id)
 }
})
test('Respuesta tardía, cancelación, doble intento y reconstrucción desde recibos',async()=>{
 const libro=new Map(),a=new Secuencia(clip('caja'),'cata',libro)
 let solicitudes=0,resolver
 const enviar=()=>{solicitudes++;return new Promise(ok=>resolver=ok)}
 a.avanzar(2700,enviar);a.avanzar(2700,enviar);a.cancelar()
 assert.equal(solicitudes,1);assert.equal(a.indice,0)
 resolver(ok());await a.pendiente;assert.equal(a.indice,1)
 const b=new Secuencia(clip('caja'),'cata',libro)
 b.avanzar(3000,e=>{solicitudes++;assert.notEqual(e.tipo,'exterior_1');return ok()})
 assert.equal(solicitudes,5);assert.equal(libro.size,5)
})
test('Rechazo de destino conserva el cepellón, su volumen y el opId',async()=>{
 let anterior=0
 for(const id of ['ajuste','enmacetar']){
  const c=clip(id),m=await montaje(c),a=new Secuencia(c,id)
  const pieza=m.datos.raiz,ids=[]
  assert.ok(m.datos.holgura>anterior);anterior=m.datos.holgura
  a.avanzar(1500,e=>{ids.push(e.opId);return {ok:a.indice===0}})
  assert.equal(a.indice,1);assert.ok(a.rechazo)
  m.pose(a.t);assert.ok(pieza.position.y>.19)
  a.reanudar();a.avanzar(1200,e=>{ids.push(e.opId);return ok()})
  assert.deepEqual(ids,[id+'-0',id+'-1',id+'-1'])
  m.pose(a.t);assert.equal(pieza,m.datos.raiz);m.destruir()
 }
})
test('Caída parcial, interrupción durante el riego y cancelación previa',()=>{
 for(const id of ['caida','distribuir','regar','pellizcar']){
  const c=clip(id),a=new Secuencia(c,id)
  a.avanzar(40,ok);a.cancelar();assert.equal(a.t,0);assert.equal(a.libro.size,0)
  a.reanudar();a.avanzar(c.efectos[0][0]+3,ok);a.cancelar()
  assert.equal(a.libro.size,1)
  a.reanudar();a.avanzar(2000,ok);assert.equal(a.libro.size,c.efectos.length)
 }
})
