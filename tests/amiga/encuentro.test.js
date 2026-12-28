import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {enCasa} from '../../src/amiga/encuentro.js'
import {crearLlegada} from '../../src/amiga/llegada.js'

test('Bigotes abre al recibir a Amiga y respeta a las mascotas de campañas anteriores',()=>{
 const juego=crearCampana({almacen:null})
 assert.ok(juego.accion('nueva',{espacio:1,nombre:'La Dalia',fuente:'jardin',fisica:true}).ok)
 const id=juego.leer().id
 const comprar=()=>juego.accion('mascotas',{modo:'comprar',id:'atun'})
 assert.equal(comprar().ok,false)
 for(const fase of ['puerta','entrada','caricia']){
  const mundo={prologo:{amiga:{fase}},compras:{}}
  assert.ok(juego.accion('bitacora',{id,mundo}).ok)
  assert.equal(comprar().ok,fase==='caricia')
 }
 assert.equal(juego.leer().restaurada,false)
 assert.equal(enCasa({restaurada:true}),true)
 assert.equal(enCasa({restaurada:false}),false)
})

function escenario(t,fase,restaurada=false){
 const anterior=globalThis.document
 t.after(()=>{if(anterior)globalThis.document=anterior;else delete globalThis.document})
 globalThis.document={createElement:()=>({style:{},remove(){}}),body:{append(){}}}
 const calle={t:0,target:0},ctrl={ajustes:{},actuators:{calle},player:{},cerrarEntrada(){calle.t=calle.target=0},look(){},obstaculos:()=>[]}
 const datos={prologo:fase?{amiga:{fase}}:{}}
 const faltas=['alguna tarea']
 const llamados=[]
 const ctx={ctrl,datos,camara:{},techo:{},reparto:{},prologo:{pausa(){}},camera:{aspect:16/9},
  renderer:{shadowMap:{}},rueda:{presentarAmiga(){llamados.push('rueda')}},
  juego:{leer:()=>({sede:'hoja',fisica:true,restaurada})},obras:{faltas:()=>faltas},
  modal(v){this.enModal=v},mirar(){},guardar(){},avisar(){},equipar(){},sonido:n=>llamados.push(n),
  amiga:{actuar(){},retirar(){},recibir(){llamados.push('entrada')}}}
 const llegada=crearLlegada(ctx)
 llegada.iniciar()
 function avanzar(s){for(let i=0;i<s*30;i++)llegada.paso(1/30)}
 return {llegada,ctx,calle,faltas,llamados,avanzar}
}

test('Solo la última tarea inicia los planos y Amiga puede esperar indefinidamente',t=>{
 const {llegada:l,calle,ctx,faltas,llamados,avanzar}=escenario(t)
 l.revisar();avanzar(1)
 assert.equal(l.cine,false)
 faltas.pop()
 ctx.prologo.llevando=true
 l.revisar();avanzar(1)
 assert.equal(l.cine,false)
 ctx.prologo.llevando=false
 avanzar(16)
 assert.equal(l.fase,'puerta')
 assert.deepEqual(llamados,['amiga','patita','patita'])
 l.revisar();avanzar(90)
 assert.equal(l.cine,false)
 assert.equal(l.fase,'puerta')
 assert.equal(calle.target,0)
 assert.ok(!llamados.includes('entrada'))
})

test('Continuar en la puerta conserva la espera y continuar durante la entrada libera la rueda una vez',t=>{
 const {llegada:l,calle,llamados,avanzar}=escenario(t,'puerta')
 avanzar(1)
 assert.equal(l.cine,false)
 calle.target=calle.t=1
 avanzar(.2)
 assert.equal(l.fase,'entrada')
 assert.equal(l.musica,'amiga')
 l.salir();calle.target=calle.t=0;l.iniciar();avanzar(.2)
 assert.equal(calle.target,1)
 calle.t=1;avanzar(10)
 assert.equal(l.fase,'caricia')
 l.revisar();avanzar(10)
 assert.deepEqual(llamados,['entrada','rueda'])
})

test('No se repite la llegada al cargar una campaña ya restaurada',t=>{
 const {llegada:l,faltas,avanzar}=escenario(t,undefined,true)
 faltas.pop();l.revisar();avanzar(1)
 assert.equal(l.cine,false)
 assert.equal(l.musica,'')
})
