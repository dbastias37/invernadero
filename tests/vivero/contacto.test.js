import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {Malla} from '../../src/estudio/malla.js'
import {prepararBrisa,brisaVivero} from '../../src/vivero/brisa.js'
import {aplicarPoda} from '../../src/poda/follaje.js'

function planta(alturas=[0],cortes=[]){
 const raiz=new Group(),m=new Malla(1)
 m.epidermis('F001',42,6)
 for(const [i,y] of alturas.entries()){
  const ini=m.pos.length/3
  m.banda(12,5,(u,ang,j)=>{
   const ancho=.022*Math.sin(Math.PI*u)**.5+.0003
   m.punto(new Vector3(.16*u,y,ancho*(j/2-1)),0x88bb66)
  },false)
  m.limbo('h'+i);m.foliar(ini,'h'+i)
 }
 const geo=m.montar(raiz).geometry
 // Aislar el contacto del relieve aleatorio de la cutícula.
 for(let i=0;i<geo.attributes.position.count;i++)geo.attributes.position.setY(i,alturas[Math.floor(i/65)])
 if(cortes.length)aplicarPoda(raiz,{hojasCortadas:cortes})
 return prepararBrisa(raiz,42)
}
function entorno(...plantas){
 const cam=new Group(),motor=brisaVivero()
 const ctrl={player:{x:0,z:0,gait:0,yaw:0},actuators:{calle:{t:0},servicio:{t:0}}}
 function paso(n=1){
  for(let i=0;i<n;i++){
   motor.paso(1/60,ctrl,true)
   for(const b of plantas)motor.aplicar(b,b.raiz)
   motor.resolver(cam)
  }
 }
 return {cam,ctrl,paso}
}
test('Contacto entre puntas opuestas, aproximación, reposo y retirada',()=>{
 const a=planta(),b=planta(),{paso}=entorno(a,b)
 b.raiz.rotation.y=Math.PI
 b.raiz.position.set(.24,.01,0)
 paso(4)
 assert.ok(a.piel.roces.every(x=>x===0))
 for(let i=0;i<=14;i++){
  b.raiz.position.y=.01-.001*i
  paso(2)
  const distancia=b.raiz.position.y+.83*(b.piel.roces[4]-a.piel.roces[4])
  assert.ok(distancia>0,'Se atravesaron las hojas a '+b.raiz.position.y+' m, distancia '+distancia)
 }
 paso(60)
 const antes=a.piel.roces.slice()
 assert.ok(antes[4]<0&&b.piel.roces[4]>0)
 paso(60)
 assert.deepEqual(a.piel.roces,antes)
 b.raiz.position.x=.45
 paso(120)
 assert.ok(a.piel.roces.every(x=>x===0))
 assert.ok(b.piel.roces.every(x=>x===0))
})
test('Autocontacto de dos limbos, poda y conservación de la malla',()=>{
 const a=planta([0,0]),geo=a.raiz.children[0].geometry,datos=geo.attributes.position.array.slice()
 entorno(a).paso(10)
 assert.ok(a.piel.roces[4]*a.piel.roces[7]<0)
 assert.deepEqual(datos,geo.attributes.position.array)
 const b=planta([0,0],['h0'])
 entorno(b).paso(5)
 assert.equal(b.piel.hojas.length,1)
 assert.ok(b.piel.roces.every(x=>x===0))
})

test('Cambio de escala, crecimiento y caras retiradas de la escena',()=>{
 const a=planta(),b=planta(),m=b.raiz.children[0],{paso}=entorno(a,b)
 a.raiz.scale.set(1.2,.8,.9)
 b.raiz.position.y=.04
 const posicion=m.geometry.attributes.position.clone()
 for(let i=0;i<posicion.count;i++)posicion.setY(i,-.04)
 m.geometry.morphAttributes.position=[posicion]
 m.updateMorphTargets()
 paso(2)
 assert.ok(a.piel.roces.every(x=>x===0))
 m.morphTargetInfluences[0]=1
 paso(4)
 assert.ok(a.piel.roces[4]<0&&b.piel.roces[4]>0)
 b.raiz.visible=false
 paso(90)
 assert.ok(a.piel.roces.every(x=>x===0))
})

test('El espacio de las manos y la distancia dejan dormir el contacto',()=>{
 const a=planta(),b=planta(),{ctrl,paso,cam}=entorno(a,b)
 ctrl.inHand=true;ctrl.moving=b.raiz
 paso(4)
 assert.ok(a.piel.roces.every(x=>x===0))
 ctrl.inHand=false;ctrl.moving=null
 cam.position.x=5
 paso(6)
 assert.ok(b.piel.roces.every(x=>x===0))
 cam.position.x=0
 paso(6)
 assert.ok(a.piel.roces[4]*b.piel.roces[4]<0)
})

test('La sombra y la lámina usan el mismo vector de contacto, aun sin brisa',()=>{
 const a=planta([0,0]),m=a.raiz.children[0]
 entorno(a).paso(4)
 for(const material of [m.material,m.customDepthMaterial]){
  const s={vertexShader:'#include <begin_vertex>\n#include <project_vertex>',fragmentShader:'',uniforms:{}}
  material.onBeforeCompile(s)
  assert.equal(s.uniforms.roces.value,a.piel.roces)
  assert.equal(s.vertexShader.match(/attribute vec3 foliar;/g).length,1)
  assert.ok(s.vertexShader.includes('roces[idRoce]'))
 }
 assert.equal(a.forma.w,0)
 assert.ok(a.piel.roces.some(x=>x))
})
