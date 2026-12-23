import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {madera,lacado,proyectarCaja} from '../../src/materiales/carpinteria.js'
import {metal,loza,esmaltado} from '../../src/materiales/herrajes.js'
import {luzReflejada} from '../../src/materiales/mapas.js'
import {terminarPieza} from '../../src/ceramica.js'

const cerca=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' ≠ '+b)
test('La veta sigue el eje largo y conserva su escala en el canto, la cara y el poste',()=>{
 for(const [dim,eje] of [[[.7,.08,2.8],2],[[2.3,.08,1.2],0],[[.05,1.5,.05],1]]){
  for(const geo of [new T.BoxGeometry(...dim),new RoundedBoxGeometry(...dim,1,.004)]){
   proyectarCaja(geo,'madera',.3,1,.4,...dim)
   const {position,uv}=geo.attributes
   for(let cara=0;cara<6;cara++){
    if(Math.floor(cara/2)===eje)continue
    const inicio=cara*uv.count/6
    for(let i=inicio;i<inicio+uv.count/6;i++){
     const delta=position.getComponent(i,eje)-position.getComponent(inicio,eje)
     cerca(uv.getX(i)-uv.getX(inicio),delta/2.26)
    }
   }
   const previo=uv.array.slice()
   geo.rotateY(Math.PI/2).translate(3,2,1)
   assert.deepEqual(uv.array,previo)
  }
 }
})

test('Un mapa por acabado, con mipmaps y normales independientes del color',()=>{
 const a=madera(0xa76536),b=madera(0xd09551),c=lacado(0x224d3d)
 assert.equal(a.map,b.map)
 assert.equal(a.normalMap,c.normalMap)
 assert.notEqual(a.map,c.map)
 assert.ok(a.map.image.width>=2048)
 for(const m of [a,c,metal(0xd79444),esmaltado(0x224d3d)]){
  assert.equal(m.map.colorSpace,T.SRGBColorSpace)
  assert.equal(m.normalMap.colorSpace,T.NoColorSpace)
  for(const t of [m.map,m.normalMap]){
   assert.ok(t.userData.compartido&&t.generateMipmaps)
   assert.equal(t.minFilter,T.LinearMipmapLinearFilter)
   assert.ok(t.anisotropy>=4)
  }
 }
})
test('Cobre y loza responden a la claridad sin duplicar el entorno al agrupar',()=>{
 const cobre=metal(0xcd8854),porcelana=loza(0xffefd1),copia=cobre.clone()
 assert.equal(copia.envMap,porcelana.envMap)
 assert.notEqual(cobre.normalMap,porcelana.normalMap)
 assert.ok(cobre.metalness>porcelana.metalness)
 const brillo=(dia,gris)=>{
  luzReflejada(dia,gris);copia.onBeforeRender()
  return copia.envMapIntensity
 }
 const sol=brillo(1,0),nubes=brillo(1,1),noche=brillo(0,0)
 assert.ok(sol>nubes&&nubes>noche&&noche>0)
 assert.equal(brillo(1,0),sol)
})
test('Las incisiones de la greda se quedan fuera del recipiente y la cavidad tiene sombra',()=>{
 function muestra(tipo,h){
  const perfil=[[0,0],[.06,0],[.08,.77*h],[.09,h],[.08,h],[.075,.77*h],[.05,.008],[0,.008]]
  const m=new T.Mesh(new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),24),new T.MeshStandardMaterial())
  terminarPieza(m,tipo,h)
  return m
 }
 const g=muestra('greda',.15),otra=muestra('greda',.23),cacao=muestra('cacao',.2)
 const {color,uv}=g.geometry.attributes
 assert.ok(uv.getY(2)<uv.getY(3)&&uv.getY(5)>uv.getY(4))
 assert.ok(color.getX(7)<color.getX(5)&&color.getX(5)<color.getX(4))
 assert.equal(g.material.map,otra.material.map)
 assert.notEqual(g.material.map,cacao.material.map)
 assert.ok(g.material.roughness>cacao.material.roughness)
 assert.equal(g.material.map.wrapT,T.ClampToEdgeWrapping)
})
test('Las cubiertas conservan apoyos, herrajes y el rótulo editable al agrupar',async()=>{
 const nada=()=>{}
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop:nada})},{get:(o,k)=>o[k]??nada})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{
  const {objects}=await import('../../src/objects.js')
  const scene=new T.Scene(),todos=objects(scene)
  scene.updateMatrixWorld(true)
  const placa=scene.getObjectByName('Placa del mostrador')
  const {map,transparent,depthWrite,alphaTest}=placa.material
  assert.equal(map.image.width,2048)
  assert.equal(map.minFilter,T.LinearMipmapLinearFilter)
  assert.ok(map.generateMipmaps&&map.anisotropy>=8)
  assert.ok(transparent&&!depthWrite&&alphaTest===0,'El borde de las letras conserva coberturas parciales')
  for(const id of ['mostrador','isla-1','vitrina-1','repisa-frontal-0','escritorio']){
   const {node,shelves}=todos.get(id)
   const mallas=node.children.filter(o=>o.isMesh&&o.material.map?.name==='Roble aceitado')
   assert.equal(mallas.length,1,id)
   assert.ok(mallas[0].geometry.attributes.uv.array.every(Number.isFinite))
   for(const {y} of shelves){
    const rayo=new T.Raycaster(node.localToWorld(new T.Vector3(.079,y+.03,.067)),new T.Vector3(0,-1,0))
    const hit=rayo.intersectObjects(mallas,false)[0]
    assert.ok(hit,id)
    cerca(hit.distance,.03)
   }
  }
  const cesta=todos.get('funda').node
  assert.ok(cesta.children.some(o=>o.material?.map?.name==='Yute entrelazado'))
  assert.ok(cesta.children.some(o=>o.material?.map?.name==='Cordón de yute'))
 }finally{delete globalThis.document}
})
