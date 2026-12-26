import test from 'node:test'
import assert from 'node:assert/strict'
import {simulationHz,createFrameLimiter,limitesFPS} from '../../src/qx/reloj.js'
import {validarPantalla,medirFluidez,escala3D,resolucionVecina,filtros,cine} from '../../src/menu/pantalla.js'

test('Se conserva la escala previa y los filtros parten apagados en un guardado antiguo',()=>{
 const p={calidad:75,teclas:{KeyE:'KeyU'}}
 validarPantalla(p)
 assert.equal(escala3D(p.calidad,2),1.125)
 assert.equal(p.fps,60)
 assert.equal(p.protegerFPS,true)
 assert.equal(p.mostrarFPS,false)
 assert.equal(p.teclas.KeyE,'KeyU')
 assert.equal(filtros.length,5)
 for(const [id] of filtros){
  assert.equal(p[id],0)
  assert.ok(cine[id]>0&&cine[id]<=100)
 }
 Object.assign(p,{calidad:-1,fps:40,bloom:130,grano:NaN,vineta:'18',colorido:-15,nitidez:35.2,protegerFPS:false})
 validarPantalla(p)
 assert.equal(p.calidad,50)
 assert.equal(p.fps,60)
 assert.equal(p.protegerFPS,false)
 assert.deepEqual(filtros.map(([id])=>p[id]),[0,100,0,35,0])
})

test('El límite sigue el refresco, mantiene el paso fijo y tolera la variación de los cuadros',()=>{
 assert.equal(simulationHz,60)
 for(const hz of [30,60,75,90,120,144,165,240]){
  for(const limite of limitesFPS){
   const toca=createFrameLimiter()
   let n=0
   for(let i=0;i<hz*10;i++)if(toca(i*1000/hz+Math.sin(i)*.3,limite))n++
   assert.ok(Math.abs(n-Math.min(hz,limite||hz)*10)<=1,`${hz} Hz · ${limite} FPS · ${n} en 10 s`)
  }
 }
 const toca=createFrameLimiter()
 assert.ok(toca(0,30))
 assert.ok(!toca(5,30))
 assert.ok(toca(6,120))
 assert.ok(!toca(6,120))
 assert.ok(!toca(NaN,120))
 assert.ok(toca(3000,30))
 assert.ok(!toca(3002,30))
 assert.ok(toca(3003,0))
})

test('La protección espera una caída sostenida y recupera los filtros sin contar las pausas',()=>{
 const m=medirFluidez()
 let t=0
 const segundo=(hz,limite=60,proteger=true)=>{
  let medido
  for(let i=1;i<=hz;i++)medido=m.cuadro(t+1000*i/hz,limite,proteger)??medido
  t+=1000
  assert.equal(medido,hz)
 }
 m.cuadro(t,60,true)
 segundo(20)
 segundo(60)
 segundo(30,30)
 segundo(30,30)
 assert.equal(m.pausados,false)
 segundo(20)
 m.cortar()
 t+=95000
 assert.equal(m.cuadro(t,60,true),undefined)
 segundo(20)
 assert.equal(m.pausados,false)
 segundo(20)
 assert.equal(m.pausados,true)
 for(let i=0;i<4;i++)segundo(60)
 assert.equal(m.pausados,true)
 segundo(60)
 assert.equal(m.pausados,false)
 segundo(60,144)
 segundo(60,144)
 assert.equal(m.pausados,false)
 segundo(10,60,false)
 segundo(10,60,false)
 assert.equal(m.pausados,false)
 segundo(15)
 segundo(15)
 assert.equal(m.pausados,true)
 m.reiniciar()
 assert.equal(m.pausados,false)
})

test('Las resoluciones estándar conservan la proporción y sobreviven a una recarga',()=>{
 for(const [w,h,d] of [[1920,1080,1],[720,1280,2]]){
  let calidad=100
  const modos=[]
  while(calidad>50){
   const prefs={calidad:resolucionVecina(calidad,-1,w,h,d)}
   validarPantalla(prefs)
   assert.ok(prefs.calidad<calidad)
   calidad=prefs.calidad
   const k=escala3D(calidad,d)
   modos.push([Math.floor(Math.max(w,h)*k),Math.floor(Math.min(w,h)*k)])
  }
  assert.deepEqual(modos,[[1600,900],[1365,768],[1280,720],[1066,600],[960,540]])
  for(let i=0;i<modos.length;i++)calidad=resolucionVecina(calidad,1,w,h,d)
  assert.equal(calidad,100)
 }
})

test('Los divisores exactos de la frecuencia mantienen un intervalo regular incluso con fluctuaciones',()=>{
 for(const hz of [60,90,120,240]){
  const toca=createFrameLimiter()
  for(let i=0;i<300;i++)assert.equal(toca(i*1000/hz+Math.sin(i*.5)*.3,hz/2),i%2===0)
 }
})
