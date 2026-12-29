import test from 'node:test'
import assert from 'node:assert/strict'
import {barrido,pasada,suelosBarrido,suficiente} from '../../src/obras/barrido.js'
import {ingles} from '../../src/idioma/texto.js'

function preparar(){
 const suelos=suelosBarrido()
 for(const p of suelos)p.b=barrido(p)
 return suelos
}
function tiempo(a,segundos,fps=60){
 for(let i=0;i<Math.round(segundos*fps);i++)a.avanzar(1/fps)
}
function arrastrar(a,dx=-190,dy=0,fps=60){
 a.gesto(dx,dy);a.soltar();tiempo(a,1.7,fps)
 assert.ok(a.fin)
 assert.ok(a.monton.every(m=>m.r.dentro&&m.r.desliz===1))
}
test('hay restos en todo el salón, salvo el mostrador, y sólo en la vereda del frontis',()=>{
 const suelos=preparar()
 for(const p of suelos){
  const celdas=new Set()
  for(const r of p.b.restos){
   const u=r.x-p.x+p.ancho/2,v=r.z-p.z+p.alto/2
   assert.ok(u>=0&&u<p.ancho&&v>=0&&v<p.alto)
   assert.ok(!p.area||p.area(u,v))
   if(p.fuera)assert.ok(r.x> -4.38&&r.x<-.42&&r.z>.21&&r.z<9.39)
   celdas.add(Math.floor(u*4/p.ancho)+4*Math.floor(v*4/p.alto))
  }
  assert.ok(celdas.size>=15,p.id)
 }
 const [a,b,c]=suelos.filter(p=>p.fuera).map(p=>p.b.restos.length)
 assert.ok(a>b*1.7&&c>b*1.7&&a!==c)
 const greda=suelos.find(p=>p.id==='greda').b.restos
 const cerca=(x,z)=>greda.filter(r=>Math.hypot(x-r.x,z-r.z)<.39).length
 assert.ok(cerca(2.24,7.85)>4*cerca(4.1,7.85))
})
test('apoyar la escoba, soltar o moverla en el aire no recoge restos',()=>{
 const suelos=preparar(),original=suelos.map(p=>p.b.guardar())
 for(const dx of [0,120]){
  const a=pasada(suelos,false,1.95,4.65,.2)
  a.gesto(dx,32);tiempo(a,.5);a.soltar();tiempo(a,.6)
  assert.equal(a.monton.length,0)
 }
 assert.deepEqual(suelos.map(p=>p.b.guardar()),original)
})
test('el montón se junta debajo de las cerdas y la recogida espera el cruce del labio',()=>{
 const suelos=preparar(),a=pasada(suelos,true,-1.23,1.45,0)
 const originales=suelos.find(p=>p.id==='calle0').b.restos.map(r=>r.x)
 a.gesto(-190,0);tiempo(a,.8)
 assert.ok(a.monton.length>90)
 assert.ok(a.monton.every(({r})=>r.x<originales[r.i]&&!r.dentro&&r.x<a.x+a.q.x))
 assert.ok(a.monton.some(({r})=>r.alto>.04))
 assert.equal(a.q.pala,0)
 a.soltar();tiempo(a,.16)
 assert.ok(a.monton.every(m=>!m.r.dentro))
 tiempo(a,.25)
 assert.ok(a.monton.every(({r})=>r.dentro&&r.x<=a.x+a.q.labio))
 tiempo(a,.56)
 assert.ok(a.fin)
})
test('una sola pasada cruza ambos límites del salón y no atraviesa muebles ni la fachada',()=>{
 const suelos=preparar(),protegido=(x,z)=>x>5.13&&z>3.5
 const a=pasada(suelos,false,4.96,3.5,0,protegido)
 arrastrar(a)
 assert.deepEqual([...a.afectados].map(p=>p.id).sort(),['cajaSuelo','entrada','estantes','isla'])
 for(const p of suelos)for(const r of p.b.restos){
  if(p.fuera||protegido(r.x,r.z))assert.ok(!r.dentro)
 }
 const b=pasada(suelos,true,-.5,4.75,0)
 arrastrar(b)
 assert.ok(b.monton.length&&b.monton.every(({p})=>p.fuera))
})
test('una pasada corta sólo recoge la franja tocada y repetirla no suma avance',()=>{
 const suelos=preparar(),a=pasada(suelos,false,1.95,4.65,0)
 arrastrar(a,-58)
 assert.ok(a.monton.length>0)
 assert.ok(a.monton.every(m=>m.u>0))
 const b=pasada(suelos,false,1.95,4.65,0)
 arrastrar(b,-58)
 assert.equal(b.monton.length,0)
 const c=pasada(suelos,false,1.95,4.65,0)
 arrastrar(c)
 assert.ok(c.monton.length>b.monton.length)
})
test('la misma trayectoria diagonal es independiente de los FPS y se recupera al cargar',()=>{
 const resultado=fps=>{
  const suelos=preparar()
  const a=pasada(suelos,false,2.1,7.73,1.39)
  arrastrar(a,-174,74,fps)
  const p=suelos.find(p=>p.id==='greda'),datos=p.b.guardar()
  assert.equal(barrido(p,datos).guardar(),datos)
  assert.deepEqual(barrido(p,datos).restos.filter(r=>!r.dentro),p.b.restos.filter(r=>!r.dentro))
  assert.ok(datos.length<360)
  return datos
 }
 assert.equal(resultado(12),resultado(144))
})
test('se conserva el avance parcial de los antiguos montones y del barrido por máscara',()=>{
 const p=suelosBarrido()[0]
 const bytes=new Uint8Array(5+6*401)
 for(let i=0;i<300;i++)bytes[10+6*i]=i<100?2:1
 const anterior=barrido(p,btoa(String.fromCharCode(...bytes)),100/401)
 assert.ok(anterior.avance()>=200/401&&anterior.avance()<.51)
 for(const datos of ['','3:!','incorrecto'])assert.ok(barrido(p,datos,.63).avance()>=.63)
 assert.ok(!suficiente(.9799)&&suficiente(.98)&&suficiente(1))
})
test('las instrucciones en inglés explican el nuevo gesto y el porcentaje del frontis',()=>{
 assert.equal(ingles('Arrastra a la izquierda para barrer · Suelta para recoger'),'Drag left to sweep · Release to collect')
 assert.equal(ingles('Frontis · 71 %'),'Storefront · 71 %')
})
