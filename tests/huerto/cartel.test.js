import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {marcador} from '../../src/huerto/cartel.js'

for(const [tipo,radio,bandeja] of [['almácigo',.038,true],['pedidos',.039,true],['bancal',.22,false]]){
 test(tipo+' · el palo llega al canto y deja libres las dos caras del cartel inclinado',()=>{
  const grupo=new Group()
  const soporte=marcador(grupo,'Tagete francés',radio,bandeja)
  const palo=soporte.getObjectByName('Estaca'),papel=soporte.getObjectByName('Cartel · Tagete francés')
  if(bandeja){
   const limites=new Box3().setFromObject(soporte,true)
   // La distancia entre centros en la matriz de 4 x 3 es 89 mm.
   for(const eje of ['x','z'])assert.ok(limites.min[eje]>-.0445&&limites.max[eje]<.0445)
  }
  grupo.rotation.set(.25,1.9,-.1);grupo.position.set(6,1,3)
  grupo.updateMatrixWorld(true)
  const punta=palo.localToWorld(new Vector3(0,palo.geometry.parameters.height/2,0))
  assert.ok(punta.distanceTo(papel.getWorldPosition(new Vector3()))<1e-7)
  const {depth,height,width}=papel.geometry.parameters
  const pos=palo.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   const v=papel.worldToLocal(palo.localToWorld(new Vector3().fromBufferAttribute(pos,i)))
   assert.ok(v.y<height*.025,'La punta sobresale del borde inferior')
  }
  for(const lado of [-1,1]){
   for(const x of [-.4,0,.4])for(const y of [.05,.5,.95]){
    const centro=papel.localToWorld(new Vector3(width*x,height*y,0))
    const origen=papel.localToWorld(new Vector3(width*x,height*y,lado*.1))
    const rayo=new Raycaster(origen,centro.sub(origen).normalize())
    const [hit]=rayo.intersectObject(soporte,true)
    assert.equal(hit.object,papel)
    assert.ok(Math.abs(hit.distance-(.1-depth/2))<1e-7)
    // La cara opuesta debe leerse de izquierda a derecha al girar la bandeja.
    assert.ok(Math.abs(hit.uv.x-(.5+lado*x))<1e-5)
   }
  }
 })
}
