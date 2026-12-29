import {test} from 'node:test'
import assert from 'node:assert/strict'
import {temas} from '../../src/audio/partituras.js'
import {canciones} from '../../src/audio/canciones.js'
import {interpretar,ppq} from '../../src/audio/arreglos.js'
import {anticipacion,prepararTema,seleccion,siguiente,sugerir} from '../../src/audio/disco.js'
import {midi} from '../../scripts/midi.js'

test('Entre dos hojas · catorce interpretaciones de cuatro minutos y tres partes de sintetizador editables',()=>{
 assert.equal(new Set(canciones.map(c=>c.nombre)).size,14)
 assert.deepEqual(canciones.slice(9).map(c=>c.nombre),[
  'Una hoja para mañana','Desvelo y quietud','La silla vacía','Lluvia en el letrero','Aún no amanece'
 ])
 for(const [i,c] of canciones.entries()){
  const obra=interpretar(i)
  assert.equal(obra.segundos,240)
  assert.equal(obra.pistas.length,3)
  assert.ok(obra.compases.some(b=>b.letra==='c'))
  assert.ok(obra.compases.every(b=>b.melodia.every(([j,n,l])=>j+l<=b.metro)))
  for(const p of obra.pistas){
   const fin=new Map()
   assert.ok(p.notas.length>0,c.nombre+' '+p.rol)
   for(const [t,n,d,v] of p.notas){
    assert.ok([t,n,d,v].every(Number.isInteger))
    assert.ok(t>=0&&t+d<=obra.tick&&d>0&&v>0&&v<128&&n>=0&&n<128)
    assert.ok((fin.get(n)??0)<=t)
    fin.set(n,t+d)
   }
  }
  const datos=midi(obra)
  assert.equal(datos.toString('ascii',0,4),'MThd')
  assert.equal(datos.readUInt16BE(8),1)
  assert.equal(datos.readUInt16BE(10),4)
  assert.equal(datos.readUInt16BE(12),ppq)
  assert.ok(datos.equals(midi(interpretar(i))))
  for(const j of obra.pistas.keys()){
   const parte=midi(obra,j)
   assert.equal(parte.readUInt16BE(8),0)
   assert.equal(parte.readUInt16BE(10),1)
   assert.equal(parte.readUInt32BE(18),parte.length-22)
  }
 }
})

test('El disco y los cinco temas anteriores tienen una sola melodía, sin canal de percusión',()=>{
 for(const id of [...canciones.keys(),...Object.keys(temas)]){
  const {c,pistas,compases}=interpretar(id)
  assert.deepEqual(pistas.map(p=>p.rol),['Melodía','Fondo','Bajo'])
  assert.deepEqual(pistas.map(p=>p.canal),[0,1,2])
  assert.ok(pistas.every(p=>p.voz!=='kit'&&p.notas.length))
  const [voz,fondo,bajo]=pistas,tps=c.bpm*ppq/60
  let fin=0
  for(const [t,,d] of voz.notas){
   assert.ok(t>=fin,c.nombre+' · se superponen las colas de la melodía')
   fin=t+d+.096*tps
  }
  const cambios=compases.flatMap(b=>b.armonia.map((a,i)=>{
   const j=i*b.metro/b.armonia.length
   // En el vals de riego, el segundo acorde cae en una corchea con swing.
   assert.equal(a.tick,b.tick+Math.round((j+(j%2===1?c.swing:0))*ppq/2))
   return a.tick
  }))
  assert.equal(bajo.notas.length,cambios.length)
  assert.ok(bajo.notas.every(([t,,d],i)=>Math.abs(t-cambios[i])<.02*tps&&d>.65*tps))
  // El fondo acompaña al cambio de acorde, sin marcar las subdivisiones.
  assert.ok(fondo.notas.every(([t,,d])=>d>.6*tps&&cambios.some(x=>t>=x&&t-x<.13*tps)))
 }
})

test('El reloj reserva las tres piezas en menor para la noche y conserva la elección manual',()=>{
 assert.equal(seleccion(0),0)
 assert.equal(seleccion(13),13)
 assert.equal(seleccion('clasica'),'clasica')
 for(const v of [null,{},-1,canciones.length,2.3,'3',undefined])assert.equal(seleccion(v),'auto')
 assert.equal(sugerir(15,'invernadero',false,1,false),1)
 assert.equal(sugerir(20.99,'salon',true,0,false),10)
 assert.equal(sugerir(21,'salon',true,0,false),11)
 assert.equal(sugerir(23,'salon',true,1,true),12)
 assert.equal(sugerir(5,'calle',true,0,false),13)
 for(const c of canciones.slice(11))assert.ok(c.nocturno&&c.tonalidad.endsWith('m')&&c.bpm<=63)
 for(let h=0;h<24;h+=.25)for(const zona of ['calle','salon','invernadero'])for(const agua of [0,.9]){
  const n=sugerir(h,zona,h>10,agua,false)
  assert.ok(canciones[n])
  assert.equal(!!canciones[n].nocturno,h>=21||h<7)
 }
})
test('Cada franja completa su rotación aunque en medio cambie la hora',()=>{
 const sonaron=new Set()
 let actual=-1
 const dia=[],noche=[]
 for(let k=0;k<33;k++){
  for(const h of [8,23]){
   const previa=actual
   actual=siguiente(sonaron,actual,sugerir(h,'salon',false,0,false))
   assert.notEqual(actual,previa)
   if(h===8){assert.ok(actual<11);dia.push(actual)}
   else{assert.ok(actual>=11&&actual<14);noche.push(actual)}
  }
 }
 for(const [cola,n] of [[dia,11],[noche,3]]){
  for(let j=0;j<cola.length;j+=n)assert.equal(new Set(cola.slice(j,j+n)).size,n)
 }
})

test('El reloj de audio mantiene las notas con cuadros lentos y descarta las frases vencidas',()=>{
 const nodo=()=>({pan:{},gain:{},connect(n){return n},delayTime:{setValueCurveAtTime(){}}})
 const ctx={createGain:nodo,createDelay:nodo,createStereoPanner:nodo}
 for(const id of [0,4,6,11,13,'lunes']){
  const obra=interpretar(id),eventos=[]
  const tema=prepararTema(ctx,id,.1,nodo(),(_,p,t,n,d)=>eventos.push([p.canal,t,n,d]))
  for(let t=0;t<tema.fin;t+=2.7)tema.programar(t,Math.min(tema.fin,t+anticipacion))
  const paso=60/(ppq*obra.c.bpm)
  for(const p of obra.pistas){
   const tocadas=eventos.filter(e=>e[0]===p.canal)
   assert.equal(tocadas.length,p.notas.length)
   for(const [i,[tick,n,d]] of p.notas.entries()){
    const [,inicio,tono,dur]=tocadas[i]
    assert.equal(tono,n)
    assert.ok(Math.abs(inicio-(.1+tick*paso))<1e-7&&Math.abs(dur-d*paso)<1e-7)
   }
  }
 }
 const salida=[]
 const tema=prepararTema(ctx,0,0,nodo(),(_,p,t,n,d)=>salida.push([p.rol,t,d]))
 tema.programar(0,anticipacion,false)
 assert.equal(salida.length,0)
 tema.programar(1.1,1.4)
 assert.ok(salida.some(([rol])=>rol==='Fondo')&&salida.some(([rol])=>rol==='Bajo'))
 assert.ok(salida.every(([rol,t,d])=>rol!=='Melodía'&&t>=1.1&&d>0&&t+d<2.86))
})
