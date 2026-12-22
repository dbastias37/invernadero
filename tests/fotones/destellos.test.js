import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,BufferGeometry,Float32BufferAttribute,Vector3} from 'three'
import {huerto} from '../../src/vivero/escena.js'
import {crearDestellos} from '../../src/fotones/destellos.js'

function escenario(t){
 let semilla=73
 t.mock.method(Math,'random',()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296))
 const root=new Group(),vistos=new Map(),mundo={vistos}
 const ctx={camera:{position:new Vector3(0,1,1)},vivero:{mundo},prefs:{}}
 const efecto=crearDestellos(ctx,root)
 const fuentes=Array.from({length:12},(_,i)=>({p:new Vector3(0,1,0),id:'L'+i,
  tono:0xff9922,fuerza:1,l:{celdas:['a'],equipo:'regleta'}}))
 const nube=root.children[0],geo=nube.geometry
 const avanzar=(n,lista=fuentes)=>{for(let i=0;i<n;i++)efecto.actualizar(lista,1/60)}
 return {ctx,efecto,nube,geo,avanzar,fuentes,mundo}
}

test('La luz alcanza la cara visible, sigue su crecimiento y respeta la oclusión',t=>{
 const {ctx,efecto,nube,geo,avanzar,fuentes,mundo}=escenario(t)
 const hoja=new BufferGeometry()
 const puntos=y=>new Float32BufferAttribute([.1,y,0,0,y,.1,.2,y,.2],3)
 hoja.setAttribute('position',puntos(.2))
 hoja.setAttribute('color',new Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3))
 hoja.setIndex([0,1,2]);hoja.morphAttributes.position=[puntos(.4)]
 const g=new Group(),m=new Mesh(hoja);g.add(m)
 mundo.vistos.set('a',{g,ejemplares:new Map([[1,m]])})
 avanzar(180)
 const {position,tinte}=geo.attributes
 const datos=()=>Array.from({length:geo.drawRange.count},(_,i)=>position.getY(i))
 assert.ok(nube.visible&&geo.drawRange.count>12&&geo.drawRange.count<=64)
 assert.equal(nube.material.depthWrite,false)
 assert.equal(nube.material.depthTest,true)
 assert.equal(nube.castShadow,false)
 assert.ok(tinte.getX(0)>tinte.getY(0))
 assert.ok(datos().every(y=>y>=.2&&y<1))
 assert.ok(Math.abs(Math.min(...datos())-.2015)<1e-5)
 m.morphTargetInfluences[0]=1
 efecto.actualizar(fuentes.slice(0,4).reverse(),0)
 assert.ok(Math.abs(Math.min(...datos())-.4015)<1e-5)
 m.visible=false;avanzar(1)
 assert.equal(nube.visible,false)
 m.visible=true;avanzar(16)
 assert.ok(nube.visible)
 ctx.prefs.quieto=true;avanzar(1)
 assert.equal(nube.visible,false)
 ctx.prefs.quieto=false;avanzar(16)
 fuentes.forEach(f=>f.fuerza=0);avanzar(1)
 assert.equal(geo.drawRange.count,0)
})

test('Tagete francés, cambio de detalle, cosecha y apagado conservan un único lote',t=>{
 const {ctx,nube,geo,avanzar,fuentes}=escenario(t)
 const lugar='a',mundo=huerto({espacios:new Map([[lugar,{o:{node:new Group()},y:.15,x:0,z:0,r:.12}]])})
 const plantas={a:{lugar,clave:'O001',edad:7,id:1,agua:60,semillaVisual:982,variante:0}}
 // Usar los mismos ejemplares de la escena en la prueba.
 mundo.sincronizar({plantas})
 const vistos=ctx.vivero.mundo.vistos
 vistos.set(lugar,mundo.vistos.get(lugar))
 avanzar(100)
 assert.ok(nube.visible&&geo.drawRange.count>0)
 const antes=geo.attributes.position.array.slice(0,3)
 ctx.camera.position.z=3.1;mundo.detalle(ctx.camera)
 avanzar(1)
 assert.deepEqual(geo.attributes.position.array.slice(0,3),antes)
 avanzar(120)
 assert.ok(nube.visible&&geo.drawRange.count>0)
 assert.equal(nube.parent.children.length,1)
 assert.ok(geo.attributes.position.array.every(Number.isFinite))
 avanzar(1,[])
 assert.equal(nube.visible,false)
 avanzar(90,fuentes.slice(0,1))
 assert.ok(geo.drawRange.count>0&&geo.drawRange.count<=16)
 mundo.sincronizar({plantas:{}});vistos.clear();avanzar(1)
 assert.equal(nube.visible,false)
})
