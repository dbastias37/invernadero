import {cliente} from '../../src/qx/persona.js'
import {perfil} from '../../src/personas/apariencia.js'
import {Vector3} from 'three'
import {formatos} from '../../src/proveedor/vereda.js'
import assert from 'node:assert/strict'
import test from 'node:test'

test('El guante toca ambos lados sin atravesar el kraft en los tres formatos',()=>{
const m=cliente(1,{variante:2,medio:true,oficio:'operador',apariencia:{...perfil({base:1,variante:2,gorro:1}),reparto:true}})
for(const [w,d,h] of formatos){
 for(const fase of ['levanta','marcha','apoya','suelta']){
  let peor=1,entrada=0,separa=-1
  for(let i=0;i<=20;i++){
   const t=i/20
   const bajar=fase==='apoya'?t:fase==='suelta'?1:0
   const own=fase==='levanta'?t:fase==='suelta'?1-t:1
   const y=fase==='levanta'?1.045:(.938-h*.48)*(1-bajar)
   const z=fase==='levanta'?.54:.425+.115*Math.min(1,bajar*1.58)
   m.pose({time:t,cycle:t,walk:fase==='marcha'?1:0,own,reparto:{caja:{w,h,y,z},bajar}})
   for(const {wrist,d:lado} of m.sides){
    let gap=100
    const v=new Vector3()
    wrist.traverse(o=>{
     const p=o.geometry?.attributes.position
     if(!p)return
     for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
      if(v.y>=y&&v.y<=y+h&&Math.abs(v.z-z)<=d/2){
       const g=lado*v.x-w/2
       gap=Math.min(gap,g)
       if(g<-.002)entrada++
      }
     }
    })
    peor=Math.min(peor,gap)
    if(own===1)separa=Math.max(separa,gap)
   }
  }
  assert.equal(entrada,0,w+' · '+fase)
  assert.ok(peor>=-.0001&&separa<.001,w+' · '+fase+' · contacto de la palma')
 }
}
})
