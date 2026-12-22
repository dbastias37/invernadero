import test from 'node:test'
import assert from 'node:assert/strict'
import {avanzarLuz,prevision,puntos,circuitos,objetivo,solEn,clp} from '../../src/fotones/motor.js'
import {DIA,iluminar} from '../../src/cultivo/luz.js'

const cerca=(x,y,eps=1e-6)=>assert.ok(Math.abs(x-y)<eps,x+' ≠ '+y)
const panel={equipo:'panel',celdas:['a','b'],inicio:8,fin:16,nivel:'alta',altura:.9}
function parcela(l){
 const planta={edad:4,clave:'F001'}
 const s={plantas:{a:{...planta},b:{...planta}}}
 const mapa={a:{x:11.6,y:.266,z:3.2},b:{x:11.6,y:.266,z:3.6}}
 const expansion={modulos:5}
 const mundo={expansion,fotones:{mapa,lamparas:l?{l}:{}}}
 const [a,b]=puntos(s,mundo)
 return {s,mundo,a,b,ver:()=>prevision(a,planta,mundo,[a,b],13)}
}
test('El primer cajón da la luz para la lechuga, sin gastar en iluminación',()=>{
 const {s,mundo,ver}=parcela()
 const p=s.plantas.a
 assert.deepEqual(objetivo(p),[12,17])
 assert.equal(avanzarLuz(s,mundo,DIA,8),0)
 const r=ver()
 assert.ok(r.natural>=12&&r.natural<=17)
 cerca(p.dli,r.total);cerca(p.factorLuz,1);cerca(p.oscuridadH,9)
 assert.equal(p.avisoLuz,'')
})
test('Capítulo 12 · panel de 180 W en dos sectores, a tres niveles',()=>{
 for(const [nivel,extra,kWh] of [['alta',8.64,1.44],['normal',5.616,.936],['baja',3.024,.504]]){
  const l={...panel,nivel}, {s,mundo,ver}=parcela(l)
  const r=ver();cerca(r.extra,extra)
  assert.equal(avanzarLuz(s,mundo,DIA,8),clp(l))
  cerca(s.energia.kWh,kWh);cerca(s.energia.costoCLP,kWh*220)
  cerca(s.plantas.a.dli,r.total)
  if(nivel==='alta')cerca(iluminar(circuitos(mundo.fotones),11,1).porCelda.a,300)
 }
})
test('Al cambiar la cubierta, una planta conserva su historial y cambia su previsión',()=>{
 const {s,mundo,ver}=parcela()
 avanzarLuz(s,mundo,100,8)
 const antes=ver()
 mundo.expansion.vidrios=Object.fromEntries([0,1,2,3,4].map(i=>[i,.86]))
 cerca(ver().natural/antes.natural,.86/.62, .01)
 mundo.expansion.sombras=Object.fromEntries([0,1,2,3,4].map(i=>[i,.4]))
 const futuro=ver();assert.ok(futuro.natural<antes.natural)
 avanzarLuz(s,mundo,1,8+100/120)
 assert.ok(s.plantas.a.dli>futuro.natural)
 avanzarLuz(s,mundo,DIA,8+101/120)
 cerca(s.plantas.a.dli,futuro.natural)
})
test('Regleta a baja potencia conserva el horario y reduce el pico, altura y copa vecina moderan la luz',()=>{
 const l={...panel,equipo:'regleta',nivel:'baja'}
 const {mundo,ver,a}=parcela(l)
 const r=iluminar(circuitos(mundo.fotones),8,1)
 l.nivel='alta'
 cerca(iluminar(circuitos(mundo.fotones),8,1).porCelda.a,r.porCelda.a/.35)
 const alta=ver();l.altura=1.4
 assert.ok(ver().extra<alta.extra)
 assert.ok(solEn(a,{},13,[{...a,y:a.y+.15,r:.5}])<solEn(a,{},13))
})
test('Dos reflectores independientes mantienen su flujo y acortan la noche',()=>{
 const l={...panel,equipo:'hps',inicio:18,fin:3}
 const {s,mundo,ver}=parcela(l)
 const extra=ver().extra
 mundo.fotones.lamparas.otro={...l,celdas:['d','e']}
 const r=ver();cerca(extra,r.extra)
 avanzarLuz(s,mundo,DIA,19)
 cerca(s.energia.kWh,1.8)
 assert.ok(s.plantas.a.calor>0)
 assert.ok(s.plantas.a.oscuridadH<6)
 assert.match(s.plantas.a.avisoLuz,/oscuridad/)
})
test('Desconexión y avance en intervalos pequeños concuerdan hasta el peso',()=>{
 const l={...panel,equipo:'regleta',nivel:'normal',inicio:21,fin:4}
 const {s,mundo}=parcela(l), copia=structuredClone(s),hora=2.3215123
 const suma=avanzarLuz(s,mundo,DIA*2,hora)
 let pagos=0
 for(let i=0;i<5760;i++)pagos+=avanzarLuz(copia,mundo,1,(hora+i/120)%24)
 assert.equal(pagos,suma)
 cerca(s.energia.kWh,copia.energia.kWh)
 cerca(s.plantas.a.dli,copia.plantas.a.dli)
 cerca(s.plantas.a.oscuridadH,copia.plantas.a.oscuridadH)
})

test('Los síntomas de falta y exceso de luz aparecen gradualmente y se recuperan',()=>{
 const oscuro=parcela(),muyClaro=parcela({...panel,inicio:9,fin:19,altura:.55})
 oscuro.mundo.expansion.sombras={0:.7,1:.7,2:.7,3:.7,4:.7}
 avanzarLuz(oscuro.s,oscuro.mundo,5,11)
 assert.ok(Math.abs(oscuro.s.plantas.a.sintomaLuz)<.04)
 avanzarLuz(oscuro.s,oscuro.mundo,180,11)
 avanzarLuz(muyClaro.s,muyClaro.mundo,180,12)
 assert.ok(oscuro.s.plantas.a.sintomaLuz<-.6)
 assert.ok(muyClaro.s.plantas.a.sintomaLuz>.6)
 assert.ok(muyClaro.s.plantas.a.factorLuz<1)
 assert.ok(!muyClaro.s.plantas.a.plaga)
 oscuro.mundo.expansion.sombras={}
 avanzarLuz(oscuro.s,oscuro.mundo,DIA+180,11)
 assert.equal(oscuro.s.plantas.a.sintomaLuz,0)
})
