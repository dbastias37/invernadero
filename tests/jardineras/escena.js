import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}
import {producto,recibir,lugar} from '../../src/jardineras/catalogo.js'

const s=ejemplo.estado.vivero
const f=recibir(s,producto(0,0)),a=recibir(s,producto(null,3))
f.pos={x:-1.5,z:1.9,a:-Math.PI/2}
a.pos={x:-1.5,z:7.2,a:-Math.PI/2}
a.vasos=[0,1]
s.recambios={0:1}
const pruebas=[3.5,4.75,6].map(z=>{
 const q=recibir(s,producto(19,1))
 q.pos={x:-1.5,z,a:-Math.PI/2}
 return q
})
for(const [i,clave] of ['O001','O101','O001','O082','O060'].entries()){
 const k=lugar(i<3?f:a,i)
 s.plantas[k]={id:++s.serie,lugar:k,edad:6.75,agua:67,clave,variante:i===2?1:0,semillaVisual:71+i,manual:true,revisada:true}
}
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
 const p=await b.newPage({offline:true,viewport:{width:1080,height:720}}),errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.stack)})
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,260))})
 await p.addInitScript(({estado,planos})=>{
  if(!localStorage.getItem('invernadero.campana.v1')){
   localStorage.setItem('invernadero.campana.v1',JSON.stringify(estado))
   localStorage.setItem('invernadero.segunda-hoja.local.'+estado.campana.id,JSON.stringify(planos.hoja))
   localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:90}))
  }
  requestAnimationFrame(function inicio(){if(!window.lab){requestAnimationFrame(inicio);return}lab.paused=true})
 },ejemplo)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab,null,{timeout:90000})
 const espera=()=>p.locator('#germinando').waitFor({state:'hidden',timeout:60000})
 await espera()
 await p.evaluate(()=>{document.querySelector('[data-id=campanas]').click();document.querySelector('[data-id=espacio1]').click()})
 await espera()
 const ver=async(z,archivo)=>{
  const info=await p.evaluate(z=>{
   const {mundo,ctrl,scene,objects,vivero,draw}=lab
   Object.assign(ctrl.player,{x:-3.17,z:z+.51,bob:0,side:0})
   const mirar=()=>{
    scene.updateMatrixWorld(true)
    mundo.ctx.mirar(-1.5,.83,z);ctrl.update();mundo.paso(.03)
   }
   mirar();draw(.03);mirar();draw(.03)
   return {pista:mundo.pista().texto,objetos:[...objects.keys()].filter(k=>k.startsWith('jardin')),plantas:[...vivero.mundo.vistos].filter(([k,a])=>a.guia).map(([k])=>k)}
  },z)
  if(process.env.CAPTURAS)await p.screenshot({path:'dist/'+archivo+'.jpg',quality:94})
  console.log(info)
  assert.equal(info.plantas.length,3)
 }
 await ver(7.2,'panel')
 await ver(1.9,'jardinera')
 const resultado=await p.evaluate(()=>{
  const {mundo,ctrl,objects,juego,scene,vivero}=lab,{ctx}=mundo
  const paso=()=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.02)}
  const apuntar=(x,y,z)=>{ctx.mirar(x,y,z);paso()}
  const util=ctx.jardineras.herramientas().find(o=>o[0]==='recambio-0')
  util[3]()
  apuntar(-1.5,.15,1.9)
  mundo.tecla('KeyE',{});paso()
  if(!objects.has('jardin-2-3')&&!objects.has('jardin-2-4'))throw Error('Recambio · '+mundo.pista().texto)
  const k='jardin-1-1',p=()=>juego.leer().vivero.plantas[k]
  mundo.aereas.herramientas()[0][3]()
  const mesh=vivero.mundo.vistos.get(k).guia.g.children[0],attr=mesh.geometry.attributes.position
  const info=new Set()
  for(let i=0;i<attr.count&&!p().recortesGuia;i+=509){
   const punto=mesh.localToWorld(mesh.position.clone().fromBufferAttribute(attr,i))
   if(punto.y<.75||punto.x>-1.33)continue
   apuntar(punto.x,punto.y,punto.z)
   info.add([ctx.util,ctx.hit()?.hit?.object?.name,ctx.hit()?.hit?.object===mesh,mesh.geometry.drawRange.start,ctx.hit()?.o?.id,ctx.jardineras.foco()?.texto,mundo.pista().texto].join('/'))
   if(ctx.hit()?.o?.id===k&&mundo.pista().texto.includes('Cortar guía'))mundo.tecla('KeyE',{})
  }
  const corte=p().recortesGuia
  if(!corte)throw Error('Corte · '+JSON.stringify([...info]))
  mundo.tecla('KeyQ',{})
  apuntar(-1.5,.15,1.9)
  mundo.tecla('KeyR',{});paso()
  if(juego.leer().vivero.jardineras[0].panel!=null)throw Error('Separar · '+mundo.pista().texto)
  const panel=ctx.jardineras.herramientas().find(o=>o[0]==='instalar-jardin-2')
  panel[3]();paso()
  mundo.tecla('KeyE',{});paso()
  if(!vivero.mundo.vistos.get(k)?.guia)throw Error('Acoplar · '+mundo.pista().texto)
  apuntar(-1.5,.15,1.9)
  mundo.tecla('KeyE',{});paso()
  mundo.tecla('KeyR',{})
  apuntar(-1.95,0,1.35)
  if(!mundo.pista().texto.includes('Instalar aquí'))throw Error('Mover · '+mundo.pista().texto)
  mundo.tecla('KeyE',{});paso()
  const f=juego.leer().vivero.jardineras[0]
  if(Math.abs(f.pos.x+1.95)>.1||Math.abs(f.pos.a+Math.PI/4)>.001)throw Error('Giro · '+JSON.stringify(f.pos))
  return {corte,actual:p().recortesGuia,unidades:juego.leer().vivero.jardineras.length}
 })
 console.log(resultado)
 assert.deepEqual(resultado.corte,resultado.actual)
 assert.equal(resultado.unidades,2+pruebas.length)
 const llenados=await p.evaluate(pruebas=>{
  const {mundo,ctrl,objects,juego,scene,T}=lab,{ctx}=mundo
  const paso=()=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.03)}
  const leer=()=>juego.leer().vivero
  return pruebas.map(({id,pos},j)=>{
   const k=i=>'jardin-'+id+'-'+i
   const g=objects.get('jardinera-'+id).node
   const mirar=i=>{
    const v=g.localToWorld(new T.Vector3((i-1)*.298,.392,0))
    ctx.mirar(v.x,v.y,v.z);paso();paso()
    return ctx.huerto.foco()
   }
   Object.assign(ctrl.player,{x:-2.38,z:pos.z+.14,bob:0,side:0})
   ctrl.begin(objects.get('saco'));paso()
   const f=mirar(j)
   if(f?.id!=='verterTierra-'+k(j))throw Error('Saco · '+[ctx.hit()?.o?.id,f?.id,f?.texto])
   for(let n=0;n<32;n++){
    const a=ctx.huerto.foco()
    if(a?.id!==f.id)break
    a.gesto({dt:.1,inicio:!n});paso()
   }
   f.soltar();ctrl.cancel();paso()
   const suelo=g.getObjectByName('Jardinera · tierra continua')
   if(!suelo.visible||!leer().medio.suelos[k(j)]?.ml)throw Error('Falta la mezcla')
   const h=mirar((j+1)%3)
   if(!h?.id?.startsWith('alisar-'))throw Error('Alisar · '+[ctx.hit()?.o?.id,h?.id,h?.texto])
   if(j===1)h.tocar()
   else h.gesto({dt:.1,inicio:true,dx:30})
   h.soltar();paso()
   for(let i=0;i<3;i++){
    mirar(i)
    if(ctx.hit()?.o?.id!==k(i)||!leer().medio.suelos[k(i)].llano)throw Error('Plaza sin preparar · '+i)
   }
   const r=ctx.viveroAccion({tipo:'plantar',lugar:k(j),manual:true,clave:'O001'})
   if(!r.ok)throw Error(r.mensaje)
   paso()
   if(!suelo.visible||suelo!==g.getObjectByName(suelo.name))throw Error('Se reemplazó la superficie')
   return [leer().jardineras.find(q=>q.id===id).origenTierra,leer().plantas[k(j)].clave]
  })
 },pruebas)
 console.log('Vertidos',llenados)
 assert.deepEqual(llenados,[[0,'O001'],[1,'O001'],[2,'O001']])
 const tienda=await p.evaluate(async()=>{
  const {mundo,ctrl,objects,scene,T,juego}=lab
  scene.updateMatrixWorld(true)
  const panel=objects.get('pc').node.getObjectByName('Escritorio del notebook')
  const q=panel.localToWorld(new T.Vector3()),{x,z}=panel.localToWorld(new T.Vector3(0,0,.99))
  Object.assign(ctrl.player,{x,z,bob:0,side:0})
  mundo.ctx.mirar(q.x,q.y,q.z);ctrl.update();mundo.paso(.02)
  mundo.tecla('KeyE',{})
  if(!mundo.enModal)throw Error('No abrió el notebook · '+mundo.pista().texto)
  const c=mundo.prologo.catalogo
  c.tecla({code:'KeyW'})
  for(let i=0;i<3;i++)c.tecla({code:'Tab',shiftKey:true})
  await new Promise(ok=>requestAnimationFrame(ok))
  c.tecla({code:'KeyF'})
  const foto=Object.assign(document.createElement('canvas'),{width:1260,height:750})
  foto.getContext('2d').drawImage(c.escritorio.pagina,0,0,1260,750)
  const imagen=foto.toDataURL('image/jpeg',.94)
  const saldo=juego.leer().saldo
  for(let i=0;i<2;i++)c.tecla({code:'Enter'})
  const e=juego.leer()
  return {foto:imagen.split(',')[1],monto:saldo-e.saldo,id:e.envios.at(-1)?.items?.[0]?.id}
 })
 if(process.env.CAPTURAS)writeFileSync('dist/jardineras-tienda.jpg',Buffer.from(tienda.foto,'base64'))
 console.log(tienda.id,tienda.monto)
 assert.equal(tienda.id,producto(0,0).id)
 assert.equal(tienda.monto,producto(0,0).precio)
 assert.deepEqual(errores,[])
}finally{await b.close()}
