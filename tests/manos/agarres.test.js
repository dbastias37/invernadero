import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {anillas,precision,rodear} from '../../src/agarres.js'
import {montaje} from '../../src/estudio/manos/acciones.js'
import {clips} from '../../src/estudio/manos/motor.js'

test('Pulgares enfrentados sobre la pared cercana y dedos hacia abajo',()=>{
 for(const size of [.88,1,1.12]){
  const {p}=rodear({type:'greda',w:.182,bodyH:.18},size,true)
  const [pulgar]=p.digits.slice(4)
  assert.ok(pulgar[3][0]<-1.7&&pulgar[3][2]>6)
  for(const d of p.digits.slice(0,4))assert.ok(d[3][1]<d[0][1]&&d[3][2]<0)
  for(const d of precision(0).digits.slice(1,4))assert.ok(d[3][1]<d[0][1]-4)
 }
})

test('Los dedos atraviesan los ojos de la tijera incluso en el cierre',()=>{
 for(const size of [.88,1,1.12])for(const a of [0,.05,.1,.16,.209]){
  for(const [i,d] of anillas(a,size).digits.entries()){
   const s=i===4?1:-1
   const p=new Vector3(...d[1]),q=new Vector3(...d[2])
   const z=.24*s/size
   const v=p.lerp(q,(p.z-z)/(p.z-q.z)).multiplyScalar(size).applyAxisAngle(new Vector3(0,0,1),-s*a)
   const r=Math.hypot((v.x-(s>0?9.4:9))/(s>0?2.436:5.502),(v.y-2.4*s)/2.1)
   assert.ok(r<.75)
  }
 }
})

test('La hoja sigue la junta del primer al último punto y se retrae',async()=>{
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 const m=await montaje(clips.find(c=>c.id==='cinta'))
 const {filo,ranura,cinta}=m.datos
 m.pose(750)
 assert.ok(!ranura.visible&&cinta.visible)
 let z=-Infinity
 for(let t=935;t<=1320;t+=5){
  const [,mano]=m.pose(t)
  const v=filo.localToWorld(new Vector3(0,0,-.019))
  assert.ok(Math.abs(v.x)<1e-6&&Math.abs(v.y-.183)<1e-6&&v.z>z)
  if(t===935)assert.ok(Math.abs(v.z+.2)<1e-6)
  const fin=ranura.localToWorld(new Vector3(0,0,.133))
  const inicio=cinta.localToWorld(new Vector3(0,0,-.133))
  assert.ok(Math.abs(fin.z-v.z)<1e-6&&Math.abs(inicio.z-v.z)<1e-6)
  assert.ok(mano.p.digits[4][3][2]<-5)
  z=v.z
 }
 assert.ok(Math.abs(z-.066)<1e-6)
 m.pose(1740)
 assert.ok(ranura.visible&&!cinta.visible)
 m.pose(1010)
 assert.ok(ranura.scale.z<.15&&cinta.scale.z>.85)
 m.pose(1740)
 assert.ok(filo.position.z-.019>-.079)
 m.destruir();delete globalThis.document
})

test('Trasplante conserva el ancho de los nudillos y relaja ambas manos al retirar',async()=>{
 for(const id of ['abrazar','enmacetar','ajuste']){
  const clip=clips.find(c=>c.id===id),m=await montaje(clip)
  try{
   for(const size of [.88,1,1.12]){
    for(const t of [0,180,450,710,clip.ms]){
     for(const {p} of m.pose(t,size)){
      const nudillo=j=>new Vector3(...p.digits[j][0])
      assert.ok(nudillo(0).distanceTo(nudillo(3))>7.4,id+' · palma aplastada')
      for(let j=0;j<3;j++)assert.ok(nudillo(j).distanceTo(nudillo(j+1))>2.4)
     }
    }
    if(id==='abrazar')continue
    const [i,d]=m.pose(clip.ms,size)
    assert.ok(i.v.x<-.2&&d.v.x>.2&&i.v.z>.16&&d.v.z>.16)
    for(const {p,q,v} of [i,d]){
     const yema=j=>new Vector3(...p.digits[j][3]).multiplyScalar(.01*size).applyQuaternion(q).add(v)
     assert.ok(yema(1).y<v.y&&yema(1).y>.02)
     assert.ok(yema(1).distanceTo(yema(2))>.025)
    }
   }
  }finally{m.destruir()}
 }
})

test('El visor del banco sigue el mismo corte al avanzar, pausar y retroceder',async()=>{
 const {montarClip,clips:catalogo}=await import('../../src/estudio/gestos.js')
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
 try{
  const c=catalogo.find(x=>x.id==='cinta'),b=await montarClip(c)
  const m=await montaje(clips.find(x=>x.id===c.id))
  try{
   for(const [f,t] of [[0,0],[c.contacto,935],[.6,1127.5],[.8,1320],[.8,1320],[1,1740],[.4,935]]){
    await b.mostrar(f)
    assert.ok(b.objetivo.position.distanceTo(m.pose(t)[1].v)<1e-7)
   }
   await b.mostrar(.4,false,1)
   assert.ok(b.objetivo.position.distanceTo(m.pose(0)[1].v)<1e-7)
  }finally{b.destruir();m.destruir()}
 }finally{delete globalThis.document}
})
