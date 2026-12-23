import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {handsLayer} from '../../src/grip.js'
import {ancho,alto,fondo,maxPila} from '../../src/feria/catalogo.js'

test('La pila deja libre la mira, se lleva por las asas de la base y cabe al inspeccionarla',()=>{
 const {scene,spin,eye,update,hands}=handsLayer()
 const o={type:'cosechera',w:ancho,h:alto,d:fondo,node:new Group()}
 spin.add(o.node)
 o.node.position.y=-alto/2
 const proyectar=(x,y,z)=>o.node.localToWorld(new Vector3(x,y,z)).project(eye)
 function vista(aspecto,inclinacion,rueda,inspeccion=false){
  update(o,aspecto,inspeccion,inclinacion,1.28,rueda,.012,0,false,0,inclinacion)
  scene.updateMatrixWorld(true)
  eye.updateMatrixWorld(true)
 }
 for(let n=2;n<=maxPila;n++){
  o.alturaPila=n*alto
  for(const aspecto of [16/9,9/16]){
   for(const pitch of [0,-.76,-1.53])for(const rueda of [-.075,.32]){
    vista(aspecto,pitch,rueda)
    for(const h of hands){
     assert.ok(h.root.visible)
     const asa=o.node.worldToLocal(h.root.getWorldPosition(new Vector3()))
     assert.ok(Math.abs(asa.x-h.lado*ancho/2)<.006&&Math.abs(asa.y-(alto-.021))<.001)
     assert.ok(h.cuff.getWorldPosition(new Vector3()).distanceTo(h.hombro)<=.590001)
    }
    for(const lado of [-1,1])assert.ok(proyectar(0,o.alturaPila,lado*fondo/2).y<-.1)
   }
   for(const giro of [0,.7,1.57,2.3]){
    vista(aspecto,giro,-.075,true)
    for(const x of [-ancho/2,ancho/2])for(const y of [0,o.alturaPila])for(const z of [-fondo/2,fondo/2]){
     const p=proyectar(x,y,z)
     assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1)
    }
   }
  }
 }
})
