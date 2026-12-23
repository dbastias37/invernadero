// Ejecutar después de node build.js --test. Se omiten las caminatas y el
// tiempo de cultivo, manteniendo la partida y el gesto de cobro de la campaña.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'

const {j,almacen}=semillero()
for(const [tipo,datos] of [['local',{tipo:'exponer',expuestas:[1]}],['abrir',{}]]){
 const r=j.accion(tipo,datos)
 assert.ok(r.ok,r.mensaje)
}
const acordar=j.accion('local',{tipo:'acordar',cliente:j.leer().cliente.id,lote:[1],total:2190})
assert.ok(acordar.ok,acordar.mensaje)
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const p=await b.newPage({offline:true,viewport:{width:520,height:320}})
 p.setDefaultTimeout(120000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.message)})
 await p.addInitScript(dato=>{
  localStorage.setItem('invernadero.campana.v1',dato)
  requestAnimationFrame(function pausar(){
   if(!window.lab)return requestAnimationFrame(pausar)
   lab.paused=true
  })
 },almacen.dato)
 await p.goto(pathToFileURL('dist/test.html').href)
 await p.waitForFunction(()=>window.lab?.paused)
 const r=await p.evaluate(()=>{
  const {mundo,objects,juego,barrio}=lab
  const {ctx}=mundo
  const validar=(ok,m)=>{if(!ok)throw Error(m)}
  const [espacio]=juego.listar()
  validar(espacio.partida&&juego.abrir(espacio.n,espacio.partida.id).ok,'Falta la partida de prueba')
  const estado=juego.leer()
  lab.vivero.seleccionar(estado)
  mundo.iniciar(estado.mundo.perfil)
  const registro=objects.get('caja').registro
  const spray=objects.get('spray')
  validar(spray.trigger===spray.node.getObjectByName('Gatillo'),'Gatillo fuera del aspersor')
  validar(spray.trigger.parent===spray.node&&spray.trigger.position.y===.22,'Pivote del gatillo')
  const partes={escoba:'Cerdas',llave:'Mordaza móvil',plumilla:'Labio flexible',rodillo:'Funda giratoria'}
  const tomar=ctx.equipar
  let mano
  ctx.equipar=(id,m)=>{mano=m;return tomar(id,m)}
  for(const [id,nombre] of Object.entries(partes)){
   const util=ctx.obras.implementos().find(t=>t[0]===id)
   util[3]()
   const pieza=mano.getObjectByName(nombre)
   validar(pieza&&ctx.util===id,'Falta '+nombre)
   pieza.updateMatrix()
   const inicio=pieza.matrix.clone()
   mano.articular(1);pieza.updateMatrix()
   validar(!pieza.matrix.equals(inicio),'Pieza inmóvil '+id)
   mano.articular(0);pieza.updateMatrix()
   validar(pieza.matrix.equals(inicio),'No volvió al origen '+id)
   tomar(null)
  }
  ctx.equipar=tomar
  // Se sitúa la maceta acordada en caja con el cliente al mostrador.
  const lugar=estado.mercado.acuerdo.lote[0].lugar
  objects.get(lugar).parent=objects.get('mostrador')
  Object.defineProperty(barrio,'listo',{value:true})
  ctx.hit=()=>({o:objects.get('caja')})
  const {ventas}=ctx
  const impreso=[],fuentes=[]
  // Comprobar el importe en el lienzo que se utiliza en la propia malla.
  const texto=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(t,...args){
   if(t==='$2.190'||t===estado.nombre)fuentes.push(this.font)
   impreso.push(t);return texto.call(this,t,...args)
  }
  ventas.paso(.016)
  CanvasRenderingContext2D.prototype.fillText=texto
  validar(impreso.includes('$2.190')&&impreso.includes(estado.nombre),'Importe o tienda incorrectos')
  validar(fuentes.every(f=>f.includes('Georgia')),'La pantalla o la boleta cambió de familia tipográfica')
  const cajon=registro.partes[0],act=ventas.foco()
  validar(act?.gesto,act?.texto||'Falta interacción de cobro')
  act.gesto({dy:-21});ventas.paso(.016)
  validar(registro.papel.visible&&registro.papel.scale.y>.19&&cajon.position.z===0,'Cobro anticipado')
  act.gesto({dy:-31});ventas.paso(.25)
  validar(!registro.papel.visible&&cajon.position.z>.17,'Cajón cerrado al cobrar')
  validar(juego.leer().ventas===estado.ventas+1,'La venta no se registró exactamente una vez')
  ventas.paso(1.4)
  validar(cajon.position.z===0,'Cajón abierto después del cobro')
  return {tienda:estado.nombre,ventas:juego.leer().ventas-estado.ventas,objetos:6}
 })
 assert.deepEqual(errores,[])
 console.log(r)
}finally{await b.close()}
