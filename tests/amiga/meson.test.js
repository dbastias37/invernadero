import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {crearAmiga} from '../../src/amiga/tienda.js'

function salon(azar=.2){
 const scene=new T.Scene(),ctrl={player:{x:7.42,z:4.85}}
 const barrio={listo:false,clienteId:1,visitantes:[{x:5.85,z:4.85}]}
 const mesa={id:'mostrador',type:'caja',node:new T.Group(),w:.78,d:2.78,h:1.04}
 mesa.node.position.set(6.67,0,4.85)
 scene.add(mesa.node)
 const maceta={id:'flor',parent:mesa,node:new T.Group(),w:.2,d:.2,h:.19}
 mesa.node.add(maceta.node)
 maceta.node.position.set(0,1.04,-.48)
 const objects=new Map([['mostrador',mesa],['flor',maceta]])
 const datos={}
 const a=crearAmiga({scene,ctrl,barrio,objects,plantas:()=>datos,random:()=>azar})
 a.iniciar()
 const paso=n=>{for(let i=0;i<n;i++)a.paso(1/60)}
 return {a,paso,barrio,datos,ctrl,cambiar:r=>{azar=r}}
}
test('Una oportunidad por atención, incluso si la espera es larga',()=>{
 const {a,paso,barrio,cambiar}=salon(.94)
 paso(20)
 assert.notEqual(a.actividad,'meson')
 barrio.listo=true
 paso(20)
 cambiar(.1)
 paso(100)
 assert.notEqual(a.actividad,'meson')
 barrio.clienteId=2
 paso(20)
 assert.equal(a.actividad,'meson')
})
test('Sube a la derecha, sigue la planta hasta que se retira y duerme junto a quien atiende',()=>{
 const {a,paso,barrio,datos,ctrl}=salon()
 barrio.listo=true
 paso(20)
 for(let i=0;i<1200&&a.id!=='sentada';i++)paso(1)
 assert.ok(a.apoyo?.derecha)
 datos.flor={lugar:'flor'}
 paso(22)
 assert.equal(a.id,'oliendo')
 assert.ok(Math.abs(a.mirando.z-4.37)<.001)
 paso(180)
 assert.equal(a.id,'curiosa')
 delete datos.flor
 paso(20)
 assert.equal(a.id,'sentada')
 barrio.listo=false
 paso(660)
 assert.equal(a.id,'siesta')
 Object.assign(ctrl.player,{x:a.gato.position.x+.5,z:a.gato.position.z})
 paso(600)
 assert.equal(a.id,'siesta')
 assert.ok(a.orden('bajar'))
 paso(220)
 assert.equal(a.apoyo,null)
})
