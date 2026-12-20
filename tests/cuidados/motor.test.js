import test from 'node:test'
import assert from 'node:assert/strict'
import {nueva} from '../../src/vivero/motor.js'
import {nuevoMedio} from '../../src/huerto/medio.js'
import {avanzarCuidados,cuidar,cambioSuelo,rescate,diagnostico,costoRiego,costoRecarga,opciones} from '../../src/cuidados/motor.js'

function iniciar(n=1){
 const s=nueva()
 s.medio=nuevoMedio()
 s.medio.bancales=[{n:1,w:4,d:4,paso:6}]
 for(let i=0;i<n;i++){
  const lugar='sector-B1-'+i
  s.plantas[lugar]={lugar,clave:'F001',id:++s.serie,edad:4,semillaVisual:42,agua:61,manual:true,revisada:true,plaga:false}
 }
 avanzarCuidados(s,{},.01,12)
 return s
}
const celda=(s,i=0)=>s.plantas['sector-B1-'+i]
function actuar(s,p,accion,producto,alcance){
 return cuidar(s,{accion,lugar:p?.lugar,id:p?.id,producto,alcance})
}
function confirmar(s,p){
 p.plaga=true
 assert.ok(actuar(s,p,'sonda').mensaje)
 assert.ok(p.cuarentena)
 assert.ok(actuar(s,p,'aro').mensaje)
}
test('El primer cultivo conserva su velocidad. El exceso de abono baja el factor y se puede corregir',()=>{
 const s=iniciar(),p=celda(s),c=p.cuidados
 assert.equal(p.factorCuidados,1)
 const anterior=c.N
 p.edad+=1
 avanzarCuidados(s,{},60)
 assert.ok(c.N<anterior)
 assert.equal(p.factorCuidados,1)
 const usos=s.cuidados.stock.N
 actuar(s,p,'nutrir','N')
 actuar(s,p,'nutrir','N')
 assert.equal(s.cuidados.stock.N,usos-2)
 assert.ok(c.sales>0)
 assert.ok(p.factorCuidados<1)
 actuar(s,p,'horquilla')
 assert.equal(p.factorCuidados,1)
 assert.match(diagnostico(p),/Agua .*N .*P .*K .*µ .*pH .*Aire/)
})
test('La mezcla del cepellón conserva nutrientes. El suelo restante queda separado.',()=>{
 const s=iniciar(),p=celda(s),k=p.lugar,d='maceta'
 p.cuidados.N=20
 s.medio.suelos[d]={ml:1000,llano:true}
 const previo=structuredClone(s)
 delete s.medio.suelos[d]
 delete s.plantas[k]
 s.medio.suelos[k]={ml:39650,llano:false}
 p.lugar=d;s.plantas[d]=p
 cambioSuelo(s,{tipo:'trasplantar',lugar:k,destino:d},previo)
 assert.equal(s.medio.suelos[k].fertilidad.N,20)
 assert.ok(Math.abs(p.cuidados.N-(350*20+650*58)/1000)<1e-5)
 p.cuidados.N=60
 assert.equal(s.medio.suelos[k].fertilidad.N,20)
})
test('El banco de rescate exige diagnóstico, aislamiento, tratamiento compatible, limpieza y dos controles antes del alta',()=>{
 const s=iniciar(0),p=rescate(s)
 const accion=(a,producto)=>actuar(s,p,a,producto)
 assert.ok(accion('aro').error)
 assert.ok(accion('sonda').mensaje)
 assert.ok(accion('aro').mensaje)
 assert.ok(accion('tratar','pulgon').error)
 assert.equal(s.cuidados.stock.pulgon,12)
 assert.ok(accion('tratar','oidio').mensaje)
 assert.ok(accion('sonda').error)
 accion('lavar')
 assert.ok(accion('sonda').mensaje)
 assert.ok(accion('aro').error)
 accion('sonda')
 assert.ok(accion('aro').mensaje)
 assert.ok(s.aislamiento)
 assert.ok(!rescate(s).cuarentena)
 assert.ok(cuidar(s,{accion:'adoptar',lugar:'greda'}).error)
 s.medio.suelos.greda={ml:1000,llano:true}
 assert.ok(cuidar(s,{accion:'adoptar',lugar:'greda'}).mensaje)
 assert.equal(s.plantas.greda.id,1)
 assert.equal(rescate(s),null)
 assert.equal(s.medio.suelos.greda,undefined)
})
test('Contagio 4×4 por instantáneas. A los diez minutos la exposición lateral es 12 y la diagonal 4,2',()=>{
 const s=iniciar(16),p=celda(s,5)
 p.plaga=true
 actuar(s,p,'sonda')
 avanzarCuidados(s,{},600,12)
 assert.equal(celda(s,6).cuidados.exposicion.pulgon,12)
 assert.equal(celda(s,10).cuidados.exposicion.pulgon,4.2)
 assert.equal(celda(s,7).cuidados.exposicion.pulgon,0)
 avanzarCuidados(s,{},900,12)
 assert.equal(celda(s,6).cuidados.foco,'pulgon')
 assert.equal(celda(s,7).cuidados.exposicion.pulgon,0)
 assert.equal(celda(s,6).cuidados.latente,1)
 avanzarCuidados(s,{},300,12)
 assert.equal(celda(s,7).cuidados.exposicion.pulgon,0)
 avanzarCuidados(s,{},300,12)
 assert.equal(celda(s,7).cuidados.exposicion.pulgon,6)
})
test('Aislamiento interrumpe la transmisión y el rociado por par solo alcanza ejemplares compatibles',()=>{
 const s=iniciar(16)
 for(const i of [0,1,2])confirmar(s,celda(s,i))
 avanzarCuidados(s,{},1500,12)
 assert.equal(celda(s,4).cuidados.exposicion.pulgon,0)
 assert.equal(opciones(s,celda(s),'pulgon',2).compatibles.length,3)
 actuar(s,celda(s),'tratar','pulgon',1)
 assert.equal(s.cuidados.stock.pulgon,10)
 assert.equal(celda(s,0).cuidados.foco,null)
 assert.equal(celda(s,1).cuidados.foco,null)
 assert.equal(celda(s,2).cuidados.foco,'pulgon')
})
test('Goteo pagado una vez, con reposición de frascos y protección en ausencia',()=>{
 const s=iniciar(),p=celda(s)
 p.agua=1
 avanzarCuidados(s,{},1800,23,true)
 assert.equal(p.salud,100)
 assert.equal(p.cuidados.estres,0)
 const saldo=s.saldo
 actuar(s,null,'riego')
 assert.equal(s.saldo,saldo-costoRiego)
 avanzarCuidados(s,{},60)
 assert.ok(p.agua>=55)
 assert.ok(s.cuidados.ml>0)
 actuar(s,null,'riego');actuar(s,null,'riego')
 assert.equal(s.saldo,saldo-costoRiego)
 assert.ok(actuar(s,p,'reponer','N').error)
 s.cuidados.stock.N=0
 assert.ok(actuar(s,p,'reponer','N').mensaje)
 assert.equal(s.saldo,saldo-costoRiego-costoRecarga)
})
