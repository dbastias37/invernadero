import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearAmiga} from '../../src/amiga/tienda.js'
import {rect} from '../../src/physics.js'
import {Group,PerspectiveCamera,Scene} from 'three'
import {equilibrio} from '../../src/amiga/equilibrio.js'
import {ascenso} from '../../src/amiga/ascenso.js'
import {descenso} from '../../src/amiga/descenso.js'
import {plano} from '../../src/amiga/rutas.js'

test('Equilibrio · las orejas se unen a las sienes sin esquinas al girar',()=>{
 const r=equilibrio(0),g=r.cuerpo.geometry,caras=g.index.array
 for(const giro of [0,-.27,.577]){
  r.paso(1/60,'sentada',{inmediato:true,emocion:'alegre'})
  r.rostro([giro,giro],0,0,0,.45,0,0,0)
  r.actualizar()
  const p=g.attributes.position.clone().applyMatrix4(r.huesos[4].matrix.clone().invert())
  // Silueta posterior en cortes de 2,5 mm. Interpolar cada arista para
  // que la medición no dependa de la densidad de vértices de cada lado.
  const lados=[new Float32Array(13),new Float32Array(13)]
  for(let k=0;k<caras.length;k++){
   const i=caras[k],j=caras[k%3===2?k-2:k+1]
   const a=p.getY(i),b=p.getY(j)
   if(a>=b||b<30||a>33||p.getZ(i)<12)continue
   for(let h=Math.max(0,Math.ceil(4*(a-30)));h<=12&&30+h/4<=b;h++){
    const x=p.getX(i)+(p.getX(j)-p.getX(i))*(30+h/4-a)/(b-a)
    const perfil=lados[x<0?0:1]
    perfil[h]=Math.max(perfil[h],Math.abs(x))
   }
  }
  for(const perfil of lados){
   assert.ok(perfil.every(x=>x>7&&x<8.5))
   for(let h=1;h<perfil.length-1;h++){
    const cambio=perfil[h-1]-2*perfil[h]+perfil[h+1]
    assert.ok(Math.abs(cambio)<.12,`Esquina a ${30+h/4} cm con giro ${giro}`)
   }
  }
 }
})

test('Equilibrio · la piel deformada salva el canto y el suelo al subir y al bajar',()=>{
 const r=equilibrio(0),g=r.cuerpo.geometry.attributes.position.array
 for(const h of [1.04,.79,.85,.67])for(const margen of h===1.04?[.203,.34]:[.203]){
  for(const sube of [true,false]){
   const suelo={x:0,y:.002,z:margen-1.18},mesa={x:0,y:h+.002,z:margen}
   // +Z apunta al destino en ambos sentidos.
   const ruta=sube?ascenso(suelo,mesa,margen):descenso({...mesa,z:-mesa.z},{...suelo,z:-suelo.z},margen)
   assert.ok(ruta)
   r.reiniciar()
   r.paso(0,'quieta',{inmediato:true})
   for(let i=0;i<=Math.ceil(ruta.duracion*60);i++){
    const {pos,id,vel,descenso,ascenso,canto}=ruta.paso(i/60)
    r.paso(1/60,id,{suelo:{x:0,z:pos.z,rumbo:0},vel,descenso,ascenso,canto,
     salto:{aire:0,carga:0,golpe:0,fase:0}})
    r.actualizar()
    let cruce=0
    for(let j=0;j<g.length;j+=3){
     const y=pos.y+g[j+1]*.01,z=(pos.z+g[j+2]*.01)*(sube?1:-1)
     cruce=Math.max(cruce,-y,Math.min(h-y,z))
    }
    assert.ok(cruce<1e-6,JSON.stringify({h,margen,sube,i,cruce}))
   }
  }
 }
})

test('Equilibrio · el movimiento de la cámara recupera las fibras sin avanzar la acción',()=>{
 const r=equilibrio(.2),cam=new PerspectiveCamera(60,16/9,.01,50)
 cam.position.set(0,.2,2)
 r.paso(0,'sentada',{inmediato:true})
 r.actualizar(cam,360)
 assert.equal(r.pelo.visible,false)
 cam.position.z=.56
 r.actualizar(cam,720)
 assert.equal(r.pelo.visible,true)
 assert.ok(r.pelo.geometry.instanceCount>0)
 cam.position.z=1.2;cam.rotation.y=Math.PI
 r.actualizar(cam,720)
 assert.equal(r.pelo.visible,false)
})

test('Mesón con maceta y caja · conservar un acceso con espacio para la cola, también al girarlo',()=>{
 const mesa={node:new Group(),id:'mostrador',type:'caja',w:.78,d:2.78,h:1.04}
 const caja={node:new Group(),id:'caja',w:.39,d:.41,h:.39,parent:mesa}
 const flor={node:new Group(),id:'maceta',w:.171,d:.171,h:.153,parent:mesa}
 mesa.node.add(flor.node,caja.node)
 caja.node.position.set(0,1.04,.42)
 flor.node.position.set(-.12,1.04,-.78)
 const objetos=new Map([mesa,caja,flor].map(o=>[o.id,o]))
 for(const [x,z,angulo] of [[6.67,4.85,0],[4.3,4.9,.63],[4.3,4.9,-Math.PI/2]]){
  mesa.node.position.set(x,0,z)
  mesa.node.rotation.y=angulo
  const mapa=plano(objetos),lugares=mapa.sitios.filter(p=>p.derecha)
  assert.ok(lugares.length)
  for(const q of lugares){
   assert.ok(mapa.espacio(q.base,.55))
   assert.ok(mapa.bajadaLibre(mesa,q,q.base))
   assert.ok(mapa.saltoLibre(q.base,q))
   assert.ok(!mapa.bajadaLibre(mesa,q,q.base,[q.base]))
  }
 }
})

test('Una entrega cambia el acceso y el salto reserva su pasillo para el mobiliario',()=>{
 const scene=new Scene(),ctrl={player:{x:7.42,z:4.85}}
 const mesa={id:'mostrador',type:'caja',node:new Group(),w:.78,d:2.78,h:1.04}
 mesa.node.position.set(6.67,0,4.85)
 scene.add(mesa.node)
 const a=crearAmiga({scene,ctrl,objects:new Map([[mesa.id,mesa]]),barrio:{visitantes:[]},random:()=>.22})
 a.iniciar()
 const original=a.mapa.sitios.find(s=>s.derecha&&s.central)
 assert.ok(original)
 const entrega=new Group()
 entrega.userData.plantaEntregada='colgante'
 mesa.node.add(entrega)
 entrega.position.set(0,mesa.h,-1.05)
 for(let i=0;i<20;i++)a.paso(1/60)
 assert.ok(!a.mapa.sitios.some(s=>s.derecha&&s.central))
 entrega.removeFromParent()
 for(let i=0;i<20;i++)a.paso(1/60)
 assert.ok(a.orden('descansar'))
 for(let i=0;i<1400&&a.id!=='preparar';i++)a.paso(1/60)
 assert.equal(a.id,'preparar')
 const {base,x,z}=original
 assert.ok(a.reservado(original,.12))
 assert.ok(a.ocupaMueble(rect((x+base.x)*.5,(z+base.z)*.5,.35,.12,.7)))
 assert.ok(!a.ocupaMueble(rect(3.4,6.7,1.1,.48,.7)))
 for(let i=0;i<450&&a.id!=='siesta';i++)a.paso(1/60)
 assert.equal(a.apoyo?.id,mesa.id)
 assert.ok(a.orden('bajar'))
 // Tras la mirada de despertar empieza la aproximación al borde.
 for(let i=0;i<180&&a.id!=='paso';i++)a.paso(1/60)
 assert.equal(a.id,'paso')
 assert.ok(a.reservado(base,.09))
 for(let i=0;i<220;i++)a.paso(1/60)
 assert.equal(a.apoyo,null)
 assert.ok(a.gato.position.y<.005)
})
