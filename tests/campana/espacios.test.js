import test from 'node:test'
import assert from 'node:assert/strict'
import {sesiones} from '../../src/campana/sesiones.js'
import {clavePartida,claveVisita,espacios} from '../../src/campana/espacios.js'
import {crearCampana} from '../../src/campana/index.js'
import {exportarRespaldo,restaurarRespaldo} from '../../src/respaldo.js'

function memoria(){
 const datos=new Map()
 return {datos,getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)}
}
const nueva=(j,espacio,nombre='Mi tienda')=>j.accion('nueva',{espacio,nombre,fuente:'jardin',fisica:true})
test('Cuatro campañas, incluso con el mismo nombre, y solo una abierta a la vez',()=>{
 const a=memoria(),j=sesiones(a)
 assert.equal(j.leer(),null)
 assert.equal(j.listar().length,4)
 for(const n of [0,-1,5,1.5,'2',null])assert.equal(nueva(j,n).ok,false)
 for(const n of espacios){
  assert.ok(nueva(j,n).ok)
  assert.equal(j.espacio,n)
  assert.equal(nueva(j,n%4+1).ok,false)
  assert.equal(j.abrir(1,j.listar()[0].partida.id).ok,false)
  assert.equal(j.leer().dia,1)
  j.cerrar()
  assert.equal(j.accion('amanecer').ok,false)
 }
 const ids=j.listar().map(f=>f.partida.id)
 assert.equal(new Set(ids).size,4)
 assert.equal(new Set(espacios.map(claveVisita)).size,4)
 for(const n of espacios)assert.equal(nueva(j,n).ok,false)
 const antes=new Map(a.datos)
 const otra=sesiones(a)
 assert.ok(otra.abrir(3,ids[2]).ok)
 assert.ok(otra.accion('amanecer',{espacio:1}).ok)
 assert.ok(otra.accion('licencia',{nombre:'Los Alerces',fuente:'romance'}).ok)
 otra.cerrar()
 assert.equal(j.listar()[2].partida.nombre,'Los Alerces')
 assert.equal(j.listar()[2].partida.dia,2)
 for(const n of [1,2,4])assert.equal(a.getItem(clavePartida(n)),antes.get(clavePartida(n)))
})
test('Guarda la partida antigua en su sitio y protege los datos ilegibles y la práctica',()=>{
 const a=memoria(),j=sesiones(a)
 const viejo=crearCampana({almacen:a})
 assert.ok(nueva(viejo,1,'Las Lilas').ok)
 a.setItem(clavePartida(2),'{')
 const antes=new Map(a.datos)
 assert.equal(j.listar()[0].partida.nombre,'Las Lilas')
 assert.equal(j.listar()[1].ocupado,true)
 assert.equal(nueva(j,2).ok,false)
 assert.equal(j.abrir(1,'otra').ok,false)
 j.practicar();assert.ok(j.ensayo);j.accion('amanecer');j.cerrar()
 assert.deepEqual(a.datos,antes)
})
test('Dos pestañas y un disco lleno no pisan revisiones ni ocupan espacios por error',()=>{
 const a=memoria(),j=sesiones(a),otro=sesiones(a)
 assert.equal(otro.listar()[2].ocupado,false)
 assert.ok(nueva(j,3).ok)
 assert.equal(nueva(otro,3).ok,false)
 assert.ok(otro.abrir(3,j.leer().id).ok)
 assert.ok(j.accion('amanecer').ok)
 assert.equal(otro.accion('amanecer').codigo,'REVISION')
 a.setItem=()=>{throw new DOMException('lleno','QuotaExceededError')}
 assert.equal(j.accion('amanecer').codigo,'ESPACIO')
 assert.equal(j.leer().dia,2)
 j.cerrar()
 assert.equal(nueva(j,4).ok,false)
 assert.equal(j.listar()[3].ocupado,false)
})
test('Un respaldo importado en el cuarto espacio deja el primero intacto',()=>{
 const a=memoria(),j=sesiones(a)
 for(const n of [1,4]){
  assert.ok(nueva(j,n,'Tienda '+n).ok)
  const id=j.leer().id
  assert.ok(j.accion('bitacora',{id,mundo:{compras:{}}}).ok)
  a.setItem('invernadero.segunda-hoja.local.'+id,JSON.stringify({plano:[['mesa',null,0,9,0,4,0]],fija:true}))
  if(n===1)j.cerrar()
 }
 const original=a.getItem(clavePartida(1))
 const copia=exportarRespaldo(a,j.leer(),null,null,4)
 assert.equal(JSON.parse(copia).estado.campana.nombre,'Tienda 4')
 const nuevo=restaurarRespaldo(a,copia,j.leer(),null,null,4)
 assert.notEqual(nuevo,j.leer().id)
 j.cerrar()
 assert.equal(j.listar()[3].partida.id,nuevo)
 assert.equal(a.getItem(clavePartida(1)),original)
})
test('Sin almacenamiento, cada partida temporal se conserva hasta cerrar la pestaña',()=>{
 const j=sesiones(null)
 assert.ok(nueva(j,2).ok)
 const id=j.leer().id
 j.cerrar()
 assert.equal(j.listar()[1].temporal,true)
 assert.ok(j.abrir(2,id).ok)
 assert.equal(j.persistente,false)
})
test('Borrar una de cuatro tiendas homónimas elimina solo sus datos y permite reutilizar el espacio',async()=>{
 const a=memoria(),j=sesiones(a),anexos=[]
 for(const n of espacios){
  assert.ok(nueva(j,n).ok)
  const {id}=j.leer()
  const plano='invernadero.segunda-hoja.local.'+id
  anexos[n]=[claveVisita(n),plano,plano+'.placita',plano+'.pasaje','invernadero.amiga.1.'+id,
   'invernadero.marcadores.'+id,'invernadero.copia-previa.v1.'+id]
  for(const k of anexos[n])a.setItem(k,'guardado '+n)
  j.cerrar()
 }
 a.setItem('invernadero.preferencias.v2','mis ajustes')
 a.setItem('invernadero.segunda-hoja.t1.instalacion.v1','recorrido libre')
 for(const n of [1,3,4,2]){
  const ficha=j.listar()[n-1],esperado=new Map(a.datos)
  for(const k of [clavePartida(n),...anexos[n]])esperado.delete(k)
  const r=j.borrar(ficha)
  assert.ok(r.ok)
  assert.ok(await r.originales)
  assert.deepEqual(a.datos,esperado)
  assert.equal(sesiones(a).listar()[n-1].ocupado,false)
  assert.ok(nueva(j,n).ok)
  assert.notEqual(j.leer().id,ficha.partida.id)
  assert.equal(j.leer().dia,1)
  j.cerrar()
  assert.equal(j.borrar(ficha).ok,false)
 }
})
test('Ni una ficha vieja ni otra pestaña pueden borrar o resucitar el progreso ajeno',()=>{
 const a=memoria(),j=sesiones(a),otro=sesiones(a)
 assert.equal(j.borrar(j.listar()[1]).ok,false)
 assert.ok(nueva(otro,2).ok)
 const ficha=j.listar()[1]
 assert.equal(otro.borrar(otro.listar()[1]).ok,false)
 assert.equal(j.borrar({...ficha,n:1}).ok,false)
 assert.ok(otro.accion('amanecer').ok)
 assert.equal(j.borrar(ficha).ok,false)
 assert.equal(j.listar()[1].partida.dia,2)
 const antes=j.listar()[1]
 assert.ok(j.borrar(antes).ok)
 assert.equal(otro.accion('amanecer').codigo,'REVISION')
 assert.equal(a.getItem(clavePartida(2)),null)
 assert.ok(nueva(j,2).ok)
 assert.equal(otro.accion('amanecer').codigo,'REVISION')
 assert.equal(j.listar()[1].partida.id,j.leer().id)
})
test('Se puede eliminar un guardado ilegible solo si sigue siendo el mismo',()=>{
 const a=memoria(),j=sesiones(a)
 a.setItem(clavePartida(1),'{')
 const vieja=j.listar()[0]
 a.setItem(clavePartida(1),'')
 assert.equal(j.borrar(vieja).ok,false)
 assert.equal(nueva(j,1).ok,false)
 assert.ok(j.borrar(j.listar()[0]).ok)
 assert.ok(nueva(j,1).ok)
})
test('Un fallo de almacenamiento al borrar conserva la campaña, su visita y sus anexos',()=>{
 const a=memoria(),j=sesiones(a)
 assert.ok(nueva(j,4).ok)
 a.setItem(claveVisita(4),'posición')
 a.setItem('invernadero.amiga.1.'+j.leer().id,'cama')
 j.cerrar()
 const ficha=j.listar()[3],antes=new Map(a.datos)
 for(const quitar of [()=>{},()=>{throw new Error('Bloqueado')}]){
  a.removeItem=quitar
  assert.equal(j.borrar(ficha).ok,false)
  assert.deepEqual(a.datos,antes)
 }
})
test('Borrar una campaña temporal no requiere almacenamiento ni altera la otra',()=>{
 const j=sesiones(null)
 for(const n of [1,2]){assert.ok(nueva(j,n).ok);j.cerrar()}
 const [primera,segunda]=j.listar()
 assert.ok(j.borrar(primera).ok)
 assert.equal(j.listar()[0].ocupado,false)
 assert.deepEqual(j.listar()[1],segunda)
 assert.ok(nueva(j,1).ok)
})
test('Si dos espacios comparten un identificador antiguo se respetan los datos del que queda',()=>{
 const a=memoria(),j=sesiones(a)
 assert.ok(nueva(j,1).ok)
 const k='invernadero.marcadores.'+j.leer().id
 a.setItem(k,'favoritas')
 a.setItem(clavePartida(2),a.getItem(clavePartida(1)))
 j.cerrar()
 assert.ok(j.borrar(j.listar()[0]).ok)
 assert.equal(a.getItem(k),'favoritas')
 assert.ok(j.borrar(j.listar()[1]).ok)
 assert.equal(a.getItem(k),null)
})
test('Podar en la práctica y salir conserva los cuatro guardados y permite practicar la feria',()=>{
 const a=memoria(),j=sesiones(a)
 for(const n of espacios){
  assert.ok(nueva(j,n,'Tienda '+n).ok)
  j.cerrar()
 }
 const antes=new Map(a.datos)
 const e=j.practicar('aereas'),p=e.vivero.plantas['aerea-1-0']
 assert.equal(e.id,'ensayo-aereas')
 assert.equal(j.espacio,null)
 assert.ok(j.accion('vivero',{orden:{tipo:'podar',lugar:p.lugar,id:p.id,rama:0,nudo:5}}).ok)
 j.cerrar()
 assert.equal(j.practicar('feria').id,'ensayo-feria')
 j.cerrar()
 assert.deepEqual(a.datos,antes)
 assert.equal(j.listar().filter(x=>x.ocupado).length,4)
})
