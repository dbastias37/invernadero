import test from 'node:test'
import assert from 'node:assert/strict'
import {barrido} from '../../src/obras/barrido.js'
import {ingles} from '../../src/idioma/texto.js'

function simular(b,segundos,fps=60){
 for(let i=0;i<Math.round(segundos*fps);i++)b.avanzar(1/fps)
}
function pasada(b,dx=-190,dy=0,fps=60){
 b.gesto(dx,dy);b.soltar()
 simular(b,1.48,fps)
}
test('apoyar sin mover, soltar y caminar alrededor no barren',()=>{
 const b=barrido('entrada',false)
 const original=b.guardar()
 b.gesto(0,0);simular(b,.35);b.soltar();simular(b,.53)
 assert.equal(b.guardar(),original)
 assert.equal(b.movidos,0)
 const puntos=b.restos.map(r=>[r.x,r.z])
 b.orientar(1.1);simular(b,.45)
 const c=Math.cos(1.1),s=Math.sin(1.1)
 for(const r of b.restos){
  const [x,z]=puntos[r.i]
  assert.ok(Math.hypot(c*r.x+s*r.z-x,c*r.z-s*r.x-z)<1e-8)
 }
})
test('las cerdas mueven sólo lo que tocan y una pasada corta deja restos en el piso',()=>{
 const b=barrido('calle2',true)
 const antes=b.restos.map(p=>[p.x,p.z])
 pasada(b,-48)
 assert.ok(b.movidos>0&&b.movidos<b.restos.length)
 assert.equal(b.recogidos,0)
 for(const p of b.restos)if(!p.empujado)assert.deepEqual([p.x,p.z],antes[p.i])
 const fin=b.guardar()
 simular(b,2)
 assert.equal(b.guardar(),fin)
})
test('ningún sector pierde hojas en los extremos y sólo se completa al cruzar el labio',()=>{
 for(const id of ['isla','estantes','entrada','cajaSuelo','taller','greda','calle0','calle1','calle2']){
  for(const [angulo,fps] of [[0,30],[-1.7,60],[2.1,24]]){
   const b=barrido(id,id.startsWith('calle'))
   b.orientar(angulo);simular(b,.45,fps)
   pasada(b,-181,0,fps)
   assert.ok(b.lista&&!b.terminado)
   assert.equal(b.recogidos,0)
   const total=b.restos.length
   for(let i=0;i<5&&!b.terminado;i++){
    const antes=b.recogidos
    pasada(b,-181,0,fps)
    assert.ok(b.recogidos>=antes)
    assert.equal(b.restos.filter(r=>r.dentro).length,b.recogidos)
    assert.equal(b.restos.length,total)
    for(const r of b.restos)if(r.dentro)assert.ok(r.x<=-.547&&Math.abs(r.z)<.286)
   }
   assert.equal(b.recogidos,total,id+' '+angulo)
  }
 }
})
test('recuperar una recogida parcial y migrar un montón de la versión anterior',()=>{
 const b=barrido('calle1',true)
 pasada(b);pasada(b,-188,61)
 assert.ok(b.recogidos>0&&b.recogidos<b.restos.length)
 const datos=b.guardar(),otro=barrido('calle1',true,datos)
 assert.equal(otro.guardar(),datos)
 assert.equal(otro.recogidos,b.recogidos)
 assert.equal(otro.movidos,b.movidos)
 for(let j=0;j<6&&!otro.terminado;j++)pasada(otro)
 assert.ok(otro.terminado)
 const anterior=barrido('entrada',false,null,1,.45)
 assert.equal(anterior.movidos,401)
 assert.equal(anterior.recogidos,Math.round(.45*401))
 assert.ok(anterior.lista)
 for(let j=0;j<5&&!anterior.terminado;j++)pasada(anterior)
 assert.ok(anterior.terminado)
})
test('las indicaciones también se muestran en inglés',()=>{
 assert.equal(ingles('Arrastra a la izquierda para barrer · Suelta para volver'),'Drag left to sweep · Release to lift the broom')
 assert.equal(ingles('Empuja los restos hacia la pala de la izquierda'),'Sweep the pile into the dustpan on the left')
})
test('cambiar de lado y reanudar tras un barrido diagonal no deja tierra inaccesible',()=>{
 let b=barrido('isla',false)
 for(const [i,a] of [0,.6,-1.76].entries()){
  b.orientar(a);simular(b,.42)
  pasada(b,-123,42-i*23)
  assert.ok(!b.terminado)
  b=barrido('isla',false,b.guardar())
 }
 b.orientar(2.11)
 for(let i=0;i<6&&!b.terminado;i++)pasada(b)
 assert.ok(b.terminado)
})
