// Prueba de salida de la primera tienda. Se parte de los insumos entregados
// y se adelantan los trayectos y tres intervalos de cultivo. El prólogo
// completo, incluida su persistencia, se verifica en campana/navegador.js.
import {recorrerTaller} from '../obras/recorrido.js'
import assert from 'node:assert/strict'
await recorrerTaller(async page=>{
 const errores=[]
 page.on('pageerror',e=>errores.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await page.evaluate(()=>{
  const {mundo,ctrl,scene,objects,T,juego,vivero,camera,hud,clock}=lab
  const {ctx}=mundo
  const e=()=>juego.leer()
  const paso=(t=.05)=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(t)}
  const mirar=(x,z,a,b,c)=>{
   Object.assign(ctrl.player,{x,z,bob:0,side:0})
   ctx.mirar(a,b,c);paso();paso()
  }
  const apuntar=([x,z],k,pt)=>{
   const sitio=vivero.lugares.espacios.get(k),o=objects.get(k)||sitio.o
   const q=o.node.localToWorld(new T.Vector3(...(pt||[sitio?.x||0,sitio?.y??o.h*.5,sitio?.z||0])))
   mirar(x,z,q.x,q.y,q.z)
  }
  const soltar=()=>{if(ctrl.moving||ctx.util)tecla('KeyQ');paso()}
  const tecla=k=>{for(const tipo of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(tipo,{code:k}));paso()}
  const tomar=(n,origen,pt)=>{
   soltar()
   if(!n)return
   apuntar(origen,n,pt)
   tecla('KeyE')
   if(ctrl.moving?.id!==n)throw Error('Tomar '+n+' · '+[ctrl.hover,ctrl.moving?.id,mundo.pista().texto])
  }
  const arrastrar=(pasos,dx=4,dy=2)=>{
   ctx.canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));paso()
   for(let i=0;i<pasos;i++){
    const {yaw,pitch}=ctrl.player
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}))
    ctrl.player.yaw=yaw;ctrl.player.pitch=pitch
    paso()
   }
   window.dispatchEvent(new MouseEvent('mouseup',{button:0}));paso()
  }
  const hacer=(id,n=23,x=4,y=2)=>{
   const f=mundo.huerto.foco()
   if(!f?.id?.startsWith(id+'-'))throw Error(id+' · '+[ctrl.hover,f?.id,mundo.pista().texto])
   arrastrar(n,x,y)
  }
  const esperar=segundos=>ctx.viveroAccion({tipo:'tiempo',segundos})
  const foto=()=>{
   lab.draw();hud.paso(e(),clock,false,mundo.pista());hud.visible(true)
  }
  window.ruta={ctx,paso,mirar,apuntar,tomar,soltar,hacer,arrastrar,esperar,e,tecla,foto}
  mirar(1.85,7.65,-.1,1.67,7.66)
  arrastrar(6,20,0)
  if(e().abierta||e().restaurada)throw Error('Inauguración sin planta')
 })
 const resultado=await page.evaluate(()=>{
  const {ctx,apuntar,tomar,hacer,esperar,e,tecla,arrastrar,soltar}=ruta
  const mesa=[10.08,5.76],repisa=[11.6,2.14],cama=[11.43,2.52]
  apuntar([11.16,2.22],'saco');hacer('abrirSaco')
  tomar('saco',[11.16,2.22])
  apuntar(mesa,'celda-6');hacer('verterTierra')
  apuntar(mesa,'vivero-3');hacer('verterTierra',28)
  soltar()
  apuntar(mesa,'celda-6');hacer('alisar')
  apuntar(mesa,'vivero-3');hacer('alisar')
  apuntar(repisa,'repisa-fondo',[-.5775,.862,.153]);tecla('KeyE')
  apuntar(mesa,'celda-6');hacer('plantar')
  tomar('spray',[12.44,1.64])
  apuntar(mesa,'celda-6');hacer('verterAgua',40)
  esperar(150)
  tomar('martillo',[10.1,1.81])
  for(let n=0;n<6;n++){
   apuntar(cama,'cajon-01',[0,.07,0]);hacer('armar',14,n===0||n===4?5:0,n===0||n===4?0:5)
  }
  tomar('saco',[11.16,2.22]);apuntar(cama,'sector-0');hacer('verterTierra',44)
  soltar();apuntar(cama,'sector-0');hacer('alisar')
  tomar('pala',[11.29,1.58]);apuntar(mesa,'celda-6');hacer('extraer',13)
  apuntar(cama,'sector-0');hacer('trasplantar')
  esperar(150)
  soltar();apuntar(cama,'sector-0')
  if(e().vivero.plantas['sector-0'].plaga)hacer('revisar')
  tomar('pala',[11.29,1.58]);apuntar(cama,'sector-0');hacer('extraer',13)
  apuntar(mesa,'vivero-3');hacer('trasplantar')
  esperar(60)
  soltar();apuntar(mesa,'vivero-3')
  tecla('KeyT');arrastrar(8,15,0)
  return e().vivero.plantas['vivero-3']
 })
 assert.equal(resultado.id,1)
 assert.equal(resultado.precio,2190)
 const venta=await page.evaluate(()=>{
  const {apuntar,tomar,mirar,e,paso,tecla,arrastrar}=ruta
  const {mundo,ctrl,barrio,objects}=lab
  tomar('vivero-3',[10.08,5.76])
  mirar(3.78,3.5,3.78,.79,2.54)
  tecla('KeyE')
  if(!mundo.ventas.exhibidas())throw Error('No se exhibió · '+[ctrl.moving?.id,objects.get('vivero-3').parent?.id])
  mirar(1.85,7.65,-.1,1.67,7.66)
  arrastrar(6,20,0)
  if(!e().abierta)throw Error('Apertura · '+[mundo.pendientes(),mundo.pista().texto,document.querySelector('#aviso').textContent])
  const antes=e().saldo
  function caminar(){
   for(let i=0;i<6;i++)ctrl.step()
   barrio.paso(.1,e())
  }
  for(let i=0;i<800&&(barrio.posicion?.x??0)<1;i++)caminar()
  mirar(2.86,4.63,1.2,1.36,4.8)
  if(barrio.listo)throw Error('La respuesta debe poder darse antes de llegar a caja')
  tecla('Digit1');tecla('Digit2');tecla('Digit1')
  if(!e().mercado.acuerdo)throw Error('Falta el acuerdo · '+document.querySelector('#vozVecinal').textContent)
  tomar('vivero-3',[3.78,3.5])
  mirar(5.62,4.67,6.6,1.04,4.74);tecla('KeyE')
  if(ctrl.moving)throw Error('No cabe en mostrador')
  for(let i=0;i<800&&!barrio.listo;i++)caminar()
  apuntar([7.61,5.22],'caja',[0,.24,0])
  const total=e().mercado.acuerdo.total
  arrastrar(5,0,-15)
  arrastrar(5,0,-15)
  mundo.guardar()
  const desdeDisco=JSON.parse(localStorage.getItem('invernadero.campana.v1'))
  return {ventas:e().ventas,total,diferencia:e().saldo-antes,entrega:e().mercado.entrega,
   disco:desdeDisco.campana.ventas,resto:Object.keys(e().vivero.plantas).length,pista:mundo.pista().texto}
 })
 assert.equal(venta.ventas,1,JSON.stringify(venta))
 assert.equal(venta.disco,1)
 assert.equal(venta.diferencia,venta.total)
 assert.equal(venta.entrega.id,resultado.id)
 assert.equal(venta.resto,0)
 assert.deepEqual(errores,[])
 console.log('Del almácigo al cajón, la maceta, la exposición, la conversación en el pasillo y el cobro persistente',venta)
})
