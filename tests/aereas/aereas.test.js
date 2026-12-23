import {repartir} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {macetas,anillos,cuerdas,compatible,producto,inicial,decodificar,recibir} from '../../src/aereas/catalogo.js'
import {estructura,afectado,cortar,avanzarGuias} from '../../src/aereas/ramas.js'
import {accionAerea} from '../../src/aereas/motor.js'
import {diaDePoda} from '../../src/aereas/practica.js'
import {sesiones} from '../../src/campana/sesiones.js'
import {operar} from '../../src/vivero/motor.js'
import {crearCampana} from '../../src/campana/index.js'
import {semillero} from '../campana/avanzada.js'
test('Recetas · se recuperan los 45 modelos, 50 cuerdas y 10 argollas',()=>{
 assert.deepEqual([macetas.length,cuerdas.length,anillos.length],[45,50,10])
 assert.equal(new Set(macetas.map(x=>x.nombre)).size,45)
 for(const p of macetas)for(let i=0;i<50;i++){
  const q=producto(p.i,{...inicial,c:i,a:i%10,b:i%6,d:i%5,u:i%3,m:i%6})
  assert.deepEqual(decodificar(q.id),q)
 }
 assert.equal(decodificar('aerea.12.51.2.1.0.0.0'),undefined)
})
test('Reparto · no se altera el precio y el soporte admite recambio al recargar',()=>{
 const {j,almacen}=semillero()
 const q=producto(37,{...inicial,u:1}),r=producto(36,{...inicial,u:2})
 const {revision,saldo}=j.leer()
 assert.equal(j.accion('encargarInsumos',{revision,lineas:[{...q,precio:20}]}).ok,false)
 assert.ok(j.accion('encargarInsumos',{revision,lineas:[q,r]}).ok)
 assert.equal(j.leer().saldo,saldo-q.precio-r.precio)
 j.accion('vivero',{orden:{tipo:'tiempo',segundos:181}})
 repartir(j)
 const numero=j.leer().envios.at(-1).numero
 for(let paso=0;paso<4;paso++)assert.ok(j.accion('recibirEnvio',{numero,paso}).ok)
 const k=crearCampana({almacen}),accion=orden=>k.accion('vivero',{orden}).ok
 assert.equal(k.leer().vivero.aereas[0].sku,q.id)
 assert.equal(accion({tipo:'colgar',soporte:1,pos:{x:3,y:1.41,z:5}}),false)
 assert.ok(accion({tipo:'colgar',soporte:1,pos:{x:3,y:1.41,z:.18}}))
 const poner={tipo:'insertar',i:36,lugar:'aerea-1-0'}
 assert.ok(accion(poner));assert.equal(accion(poner),false)
 assert.equal(k.leer().vivero.recambios[36],0)
})
test('Siembra, trasplante y tres volúmenes independientes',()=>{
 const s=diaDePoda().vivero
 recibir(s,producto(25));const f=s.aereas.at(-1)
 assert.ok(accionAerea(s,{tipo:'colgar',soporte:f.id,pos:{x:12,y:1.53,z:4.4}}))
 const ks=[0,1,2].map(i=>'aerea-'+f.id+'-'+i)
 for(const k of ks)s.medio.suelos[k]={llano:true,ml:1000,agua:54}
 s.lotes['O082-0']=3;s.lotes['X001-0']=1
 const plantar=(s,k,clave)=>operar(s,{tipo:'plantar',manual:true,clave,lugar:k},ks)
 assert.equal(plantar(s,ks[0],'X001').ok,false)
 assert.equal(compatible(35,'X001'),true)
 assert.equal(compatible(35,'F019'),false)
 assert.equal(operar(s,{tipo:'trasplantar',manual:true,lugar:'aerea-4-0',destino:ks[0],id:s.plantas['aerea-4-0'].id},ks).ok,false)
 let actual=s
 for(const k of ks){
  const r=plantar(actual,k,'O082');assert.ok(r.ok,r.mensaje);actual=r.s
 }
 assert.equal(new Set(ks.map(k=>actual.plantas[k].id)).size,3)
})
test('Poda · conserva los vecinos, elimina laterales que dependen del corte, rebrote activo y límite del piso',()=>{
 const p=diaDePoda().vivero.plantas['aerea-1-0']
 const ramas=estructura(p),lateral=ramas.find(r=>r.padre===0)
 assert.ok(afectado(lateral,1,0,3));assert.equal(afectado(ramas[0],3,0,3),false)
 assert.equal(cortar(p,ramas,0,1),false);assert.ok(cortar(p,ramas,0,3))
 const despues=estructura(p)
 assert.equal(despues[0].puntos.length,4)
 assert.deepEqual(despues.find(r=>r.id===1),ramas.find(r=>r.id===1))
 assert.ok(!despues.some(r=>r.padre===0))
 avanzarGuias(p,0,140);assert.deepEqual(estructura(p),despues)
 avanzarGuias(p,700,140);assert.ok(estructura(p)[0].puntos.length>4)
 for(const r of estructura(p,.1,1.6))for(const b of r.puntos)assert.ok(b.y>=-1.57)
})
test('Tienda · el potus cortado se reserva, se vende una vez y conserva el trenzado de la entrega',()=>{
 const j=sesiones(),e=j.practicar('aereas'),p=e.vivero.plantas['aerea-1-0']
 const podar=()=>j.accion('vivero',{orden:{tipo:'podar',id:p.id,lugar:p.lugar,rama:0,nudo:5}})
 assert.ok(podar().ok)
 const atender=(tipo,d)=>j.accion('local',{cliente:e.cliente.id,tipo,...d})
 assert.equal(e.mercado.actual.n,1)
 const r=atender('acordar',{lote:[p.id],total:p.precio})
 assert.ok(r.ok,r.mensaje)
 assert.equal(podar().ok,false)
 assert.equal(atender('cobrar',{mostrador:[]}).ok,false)
 const venta=atender('cobrar',{mostrador:[p.id]})
 assert.ok(venta.ok,venta.mensaje)
 const fin=j.leer()
 assert.equal(fin.mercado.entrega.aerea.sku,e.vivero.aereas[0].sku)
 assert.equal(fin.mercado.entrega.aerea.p.podas[0].n,5)
 assert.ok(!fin.vivero.aereas.some(f=>f.id===1))
 assert.equal(fin.vivero.plantas[p.lugar],undefined)
 assert.ok(!atender('cobrar',{mostrador:[p.id]}).ok)
})
test('Vender la plaza central de un triple deja las otras dos en el mismo soporte',()=>{
 const s=diaDePoda().vivero,k='aerea-2-1'
 const r=operar(s,{tipo:'vender',lugar:k,id:s.plantas[k].id},[])
 assert.ok(r.ok,r.mensaje)
 assert.deepEqual(r.s.aereas[1].vasos,[21,-1,21])
 for(const plaza of ['aerea-2-0','aerea-2-2'])assert.deepEqual(r.s.plantas[plaza],s.plantas[plaza])
 assert.equal(r.s.plantas[k],undefined)
})
test('La partida reanuda la poda y mantiene la misma posición del grupo después de moverlo',()=>{
 let dato=JSON.stringify(diaDePoda())
 const almacen={getItem:()=>dato,setItem:(_,d)=>dato=d}
 const j=crearCampana({almacen}),p=j.leer().vivero.plantas['aerea-2-0']
 const pos={x:11.9,y:1.45,z:6.3}
 assert.ok(j.accion('vivero',{orden:{tipo:'podar',lugar:p.lugar,id:p.id,rama:0,nudo:4}}).ok)
 assert.ok(j.accion('vivero',{orden:{tipo:'colgar',soporte:2,pos}}).ok)
 const e=crearCampana({almacen}).leer().vivero
 assert.deepEqual(e.aereas[1].pos,pos)
 assert.equal(e.plantas[p.lugar].podas[0].n,4)
})
