import {esperaFruto,avanzarGuia,reloj} from '../../src/jardineras/guias.js'
import {trabajarCosecha,instruccion} from '../../src/cosechas/motor.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {producto,recibir,lugar,plazas,factorRaiz} from '../../src/jardineras/catalogo.js'
import {accionJardin,composicion} from '../../src/jardineras/motor.js'
import {apta,referencia,costoPresentacion} from '../../src/campana/caja.js'
import {crearCampana} from '../../src/campana/index.js'
import {agenda,cotizar} from '../../src/prologo/promociones.js'
import {nueva,operar,adelantar} from '../../src/vivero/motor.js'
import {capacidad,nuevoMedio} from '../../src/huerto/medio.js'
import {semillero} from '../campana/avanzada.js'
import {repartir} from '../proveedor/repartir.js'
import {producto as aerea,inicial} from '../../src/aereas/catalogo.js'
const dentro={x:3.9,z:5.2,a:0},fuera={x:-1.6,z:1.8,a:Math.PI*.5}
test('Q-Express entrega las piezas una vez. Al unir y separar conserva el recambio colgado y su suelo',()=>{
 const {j,almacen}=semillero()
 const lineas=[producto(4,null),producto(null,3),aerea(0,{...inicial,u:2})]
 const {revision,saldo}=j.leer()
 // La campaña puede tener un descuento semanal para este panel.
 const {total}=cotizar(lineas,agenda(j.leer()))
 assert.ok(!j.accion('encargarInsumos',{revision,lineas:[{...lineas[0],precio:1}]}).ok)
 assert.ok(j.accion('encargarInsumos',{revision,lineas}).ok)
 assert.equal(j.leer().saldo,saldo-total)
 j.accion('vivero',{orden:{tipo:'tiempo',segundos:181}})
 repartir(j)
 const numero=j.leer().envios.at(-1).numero
 for(let paso=0;paso<4;paso++)assert.ok(j.accion('recibirEnvio',{numero,paso}).ok)
 assert.equal(j.accion('recibirEnvio',{numero,paso:3}).ok,false)
 const hacer=(unidad,accion,datos={})=>j.accion('vivero',{orden:{tipo:'jardin',unidad,accion,...datos}})
 assert.ok(hacer(1,'colocar',{sitio:dentro}).ok)
 assert.ok(!hacer(2,'colocar',{sitio:dentro}).ok)
 assert.ok(!hacer(2,'colocar',{sitio:{...fuera,z:4.8}}).ok)
 assert.ok(hacer(2,'colocar',{sitio:fuera}).ok)
 assert.ok(hacer(2,'colgar',{gancho:0,i:0}).ok)
 assert.ok(!hacer(2,'colgar',{gancho:1,i:0}).ok)
 const k='jardin-2-3'
 for(const tipo of ['abrirSaco','verterTierra','alisar']){
  const r=j.accion('vivero',{lugares:[k],orden:{tipo,lugar:k,manual:true,ml:1000}})
  assert.ok(r.ok,r.mensaje)
 }
 assert.ok(hacer(2,'unir',{otra:1}).ok)
 assert.equal(j.leer().vivero.jardineras.length,1)
 assert.ok(hacer(1,'separar').ok)
 assert.ok(hacer(2,'colocar',{sitio:fuera}).ok)
 const recarga=crearCampana({almacen}).leer()
 assert.equal(recarga.saldo,saldo-total)
 const v=recarga.vivero
 assert.equal(v.jardineras.length,2)
 assert.equal(lugar(v.jardineras[1],3),k)
 assert.ok(v.medio.suelos[k].llano)
 assert.equal(v.recambios[0],0)
})
test('Tres plazas con edades independientes. La competencia cambia el ritmo sin restar crecimiento acumulado',()=>{
 let s=nueva()
 s.medio=nuevoMedio()
 const f=recibir(s,producto(0,0));f.pos=dentro
 const lugares=plazas(f)
 assert.equal(lugares.length,3)
 s.lotes['F042-0']=4
 const plantar=k=>operar(s,{tipo:'plantar',manual:true,clave:'F042',lugar:k},[...lugares,k])
 for(const [i,k]of lugares.entries()){
  s.medio.suelos[k]={llano:true,ml:capacidad(k),agua:65}
  const r=plantar(k);assert.ok(r.ok,r.mensaje);s=r.s
  const antes=s.plantas[lugares[0]].edad
  adelantar(s,10)
  assert.ok(s.plantas[lugares[0]].edad>antes)
  assert.equal(factorRaiz(s,k),(i+1)**(-.25))
 }
 assert.equal(plantar('jardin-1-3').ok,false)
 assert.equal(plantar(lugares[0]).ok,false)
 assert.equal(s.lotes['F042-0'],1)
 assert.ok(s.plantas[lugares[0]].edad>s.plantas[lugares[2]].edad)
 adelantar(s,1900)
 assert.deepEqual(Object.values(s.plantas).map(p=>p.edad),[7,7,7])
})
test('Una etiqueta, un presupuesto y un cobro por la composición completa, incluso después de recargar',()=>{
 const {almacen}=semillero(),datos=JSON.parse(almacen.dato),s=datos.vivero
 const f=recibir(s,producto(1,2));f.pos=dentro
 const ks=plazas(f)
 for(let i=0;i<3;i++)s.plantas[ks[i]]={...s.plantas['vivero-'+i],id:++s.serie,lugar:ks[i],precio:undefined}
 const p=s.plantas[ks[0]],id=p.id
 const oferta=()=>composicion(s,p)
 const total=referencia(oferta())
 assert.ok(total>3*referencia(p)&&total>costoPresentacion(oferta()))
 s.plantas[ks[2]].plaga=true
 assert.ok(!apta(oferta()))
 delete s.plantas[ks[2]].plaga
 assert.ok(apta(oferta()))
 almacen.dato=JSON.stringify(datos)
 let j=crearCampana({almacen})
 const local=(tipo,d)=>j.accion('local',{tipo,cliente:j.leer().cliente?.id,...d})
 assert.ok(local('etiquetar',{lugar:p.lugar,id,angulo:0,precio:total}).ok)
 assert.ok(local('exponer',{expuestas:[id]}).ok)
 assert.ok(j.accion('abrir').ok)
 assert.ok(j.leer().mercado.actual.tope>=total)
 const r=local('acordar',{lote:[id],total});assert.ok(r.ok,r.mensaje)
 assert.equal(accionJardin(s,{unidad:f.id,accion:'separar'},j.leer().mercado.acuerdo.lote),undefined)
 const saldo=j.leer().saldo
 j=crearCampana({almacen})
 assert.ok(!local('cobrar',{mostrador:[]}).ok)
 const cobro=local('cobrar',{mostrador:[id]})
 assert.ok(cobro.ok,cobro.mensaje)
 assert.ok(!local('cobrar',{mostrador:[id]}).ok)
 const e=j.leer()
 assert.equal(e.saldo,saldo+total)
 assert.equal(e.vivero.jardineras.length,0)
 assert.ok(ks.every(k=>!e.vivero.plantas[k]))
 assert.equal(e.vivero.ventas[0].ejemplares.length,3)
})
test('El nuevo soporte se cubre gradualmente y el último fruto cortado no se cosecha dos veces',()=>{
 const s=nueva(),f=recibir(s,producto(4,null)),panel=recibir(s,producto(null,8))
 f.pos=dentro
 const e={campana:{ventas:1,mundo:{compras:{}}},vivero:s},k=lugar(f,1)
 const p=s.plantas[k]={id:13,lugar:k,clave:'F042',edad:7,agua:66,variante:0,manual:true,semillaVisual:74}
 const recoger=()=>trabajarCosecha({e},{pedido:'recoger',id:p.id,lugar:k,...instruccion(p)})
 assert.ok(accionJardin(s,{unidad:panel.id,accion:'unir',otra:f.id}))
 assert.equal(reloj(p).guia,2)
 assert.equal(esperaFruto(s,p),true)
 assert.throws(recoger)
 avanzarGuia(s,p,0,100)
 assert.equal(reloj(p).guia,2)
 avanzarGuia(s,p,600,100)
 assert.equal(esperaFruto(s,p),false)
 assert.ok(accionJardin(s,{unidad:f.id,accion:'podar',lugar:k,id:p.id,rama:0,nudo:3}))
 assert.equal(esperaFruto(s,p),true)
 assert.throws(recoger)
 avanzarGuia(s,p,1100,100)
 assert.equal(esperaFruto(s,p),false)
 recoger();recoger()
 assert.equal(p.edad,5)
 assert.equal(p.cortes,1)
 assert.equal(s.cosecha.length,1)
 assert.equal(reloj(p).edad,5)
 assert.ok(reloj(p).guia>=7)
 assert.throws(recoger)
})
