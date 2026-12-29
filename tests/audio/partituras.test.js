import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretar} from '../../src/audio/arreglos.js'
import {temas,temaDelMomento,material} from '../../src/audio/partituras.js'
import {intervalo,trabajar} from '../../src/audio/taller.js'
import {crearMusica} from '../../src/musica.js'

test('Los cinco temas anteriores conservan sus tempos, melodías y duración de ciclo',()=>{
 assert.deepEqual(Object.values(temas).map(t=>t.bpm),[82,92,100,96,74])
 for(const [k,{nombre,bpm,compases}] of Object.entries(temas)){
  const obra=interpretar(k)
  assert.equal(obra.c.nombre,nombre)
  assert.equal(obra.compases.length,['lunes','hojas'].includes(k)?32:16)
  assert.ok(Math.abs(obra.segundos-compases.length*240/bpm)<1e-8)
  assert.ok(obra.pistas[0].notas.every(([,n])=>compases.some(b=>b.slice(1).includes(n))))
 }
})
test('Correo, invernadero, salón, visitas y madrugada activan arreglos distintos',()=>{
 const fondo={abierta:false,restaurada:false}
 assert.equal(temaDelMomento(8,fondo,'invernadero',true),'lunes')
 assert.equal(temaDelMomento(8,fondo,'invernadero',false),'hojas')
 assert.equal(temaDelMomento(10,fondo,'salon',false),'vidrio')
 assert.equal(temaDelMomento(12,{abierta:true},'salon',false),'visita')
 assert.equal(temaDelMomento(4,{abierta:true},'calle',false),'patio')
})
test('Las superficies no confunden reparar, mojar y secar. Síntesis de todas las labores con límites finitos',()=>{
 const acciones={
  vidrio0:'llave',mojarvidrio0I:'rociar',vidrio0I:'plumilla',hojas1:'escoba',pared0:'rodillo',
  'plantar-celda-1':'semillas','verterTierra-celda-1':'granel','verterAgua-celda-1':'riego',
  'llenarAgua-balde':'llenado','alisar-sector-1':'tierra','trasplantar-patio':'tierra',
  'recolectar-1':'corte','armar-marco':'martillo','cobro-12':'papel'
 }
 for(const [id,k] of Object.entries(acciones))assert.equal(material(id),k)
 for(const [k,d] of Object.entries(intervalo)){
  let golpes=0
  function pulso(o,t,f,g,d,a){
   assert.ok(t>=0&&t<.8&&f>0&&f<10000&&g<.15&&g>0&&d>a&&d<1)
   golpes++
  }
  trabajar(k,null,0,{tono:pulso,roce:pulso,azar:(a,b)=>(a+b)/2})
  assert.ok(golpes>0&&golpes<=10&&d>.14,k)
 }
})
test('Sin Web Audio se puede iniciar, caminar, usar herramientas y salir',()=>{
 const m=crearMusica()
 m.iniciar();m.modo('juego');m.zona('invernadero')
 m.efecto('pasos');m.efecto.gesto('cobro-1',null,18,0)
 m.escena(8,null,null)
 m.destruir()
})
