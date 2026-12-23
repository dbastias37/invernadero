// Empieza tras el regalo de Cata con el kit entregado. Solo se adelantan el
// reloj de cultivo y la posición de cámara entre muebles, nunca las acciones.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER||undefined,
 args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1024,height:640},offline:true,reducedMotion:'reduce'})
 const errores=[]
 page.on('pageerror',e=>errores.push(e.stack))
 page.on('console',m=>{if(m.type()==='error')errores.push(m.text())})
 await page.addInitScript(()=>localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({teclas:{},quieto:true,calidad:65})))
 await page.goto(pathToFileURL(process.env.HTML||'dist/test.html').href)
 await page.waitForFunction(()=>window.lab)
 await page.locator('#germinando').waitFor({state:'hidden'})
 const resultado=await page.evaluate(()=>{
  const {mundo,ctrl,scene,objects,T,juego,vivero}=lab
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

  lab.paused=true;lab.menu.ocultar()
  const r=juego.accion('nueva',{espacio:1,nombre:'La Huerta',fuente:'romance',fisica:true})
  if(!r.ok)throw Error(r.mensaje)
  juego.accion('vivero',{orden:{tipo:'regalo'},lugares:[]})
  const datos={prologo:{instalado:true,foto:4},obras:{},huerto:{},ventas:{},compras:{meson:1,bandeja:1,tierra:1,kit:1}}
  juego.accion('bitacora',{id:e().id,mundo:datos})
  vivero.seleccionar(e())
  mundo.iniciar({nombre:'Ana'});ctrl.suspender(false);paso()
  const antes=e().saldo
  const s=()=>e().vivero
  const papa=()=>s().plantas['sector-0']
  // La luz del bancal modifica el ritmo de crecimiento de la papa.
  function crecerHasta(edad){
   for(let n=0;n<40&&papa()?.edad<edad;n++)esperar(60)
  }
  const comprobar=(ok,msg)=>{
   if(!ok)throw Error(msg+' · '+JSON.stringify([mundo.pista(),document.querySelector('#aviso').textContent,
    Object.values(s().plantas).map(p=>[p.clave,p.lugar,p.edad,p.agua,p.plaga,p.avisoLuz,p.avisoCuidados])]))
  }
  const mesa=[10.08,5.76],repisa=[11.6,2.14],cama=[11.43,2.52]
  apuntar([11.16,2.22],'saco');hacer('abrirSaco')
  tomar('saco',[11.16,2.22])
  apuntar(mesa,'celda-6');hacer('verterTierra')
  apuntar(mesa,'vivero-3');hacer('verterTierra',28)
  soltar()
  apuntar(mesa,'celda-6');hacer('alisar')
  apuntar(mesa,'vivero-3');hacer('alisar')
  const estante=objects.get('repisa-fondo').node
  const sobre=estante.getObjectByName('Semillero · dos niveles').children.find(o=>o.visible&&o.userData.clave==='F019-0')
  const centro=estante.worldToLocal(sobre.localToWorld(new T.Vector3(0,.065,0)))
  apuntar(repisa,'repisa-fondo',centro.toArray());tecla('KeyE')
  apuntar(mesa,'celda-6');hacer('plantar')
  tomar('spray',[12.44,1.64])
  apuntar(mesa,'celda-6');hacer('verterAgua',40)

  comprobar(s().plantas['celda-6']?.clave==='F019','No se sembró la papa')
  esperar(300)
  tomar('martillo',[10.1,1.81])
  for(let n=0;n<6;n++){
   apuntar(cama,'cajon-01',[0,.07,0]);hacer('armar',14,n===0||n===4?5:0,n===0||n===4?0:5)
  }
  tomar('saco',[11.16,2.22]);apuntar(cama,'sector-0');hacer('verterTierra',44)
  soltar();apuntar(cama,'sector-0');hacer('alisar')
  tomar('pala',[11.29,1.58]);apuntar(mesa,'celda-6');hacer('extraer',13)
  apuntar(cama,'sector-0');hacer('trasplantar')

  comprobar(papa()?.edad===3,'Falta el cepellón de la papa en el cajón')
  crecerHasta(4)
  comprobar(papa()?.edad>=4&&!papa().plaga,'La papa debe quedar establecida y sana')
  soltar();apuntar(cama,'sector-0')
  arrastrar(7,0,14)
  comprobar(papa().collar,'Falta colocar el collar del kit')
  apuntar(cama,'sector-0')
  comprobar(!mundo.pista().objetivo.includes('cepellón'),'La guía aún pide sacar una planta con collar')
  arrastrar(7,0,-14)
  comprobar(!papa().collar,'No se retiró el collar')
  tomar('pala',[11.29,1.58]);apuntar(cama,'sector-0')
  hacer('extraer',13);soltar()
  apuntar(cama,'sector-0');arrastrar(7,0,14)
  tomar('saco',[11.16,2.22]);apuntar(cama,'sector-0');arrastrar(7,0,14)
  comprobar(papa().aporcada,'Faltó aporcar la planta')
  soltar()
  crecerHasta(7)
  comprobar(papa().edad===7,'La planta no llegó a madurez')
  tomar('pala',[11.29,1.58]);apuntar(cama,'sector-0')
  arrastrar(6,12,0);arrastrar(6,0,12)
  comprobar(papa().recogida?.paso===2,'La pala no destapó las papas')
  soltar()
  for(const [n,u] of papa().recogida.unidades.entries()){
   const tuberculo=scene.getObjectByName(u.id)
   comprobar(tuberculo,'Falta la malla de '+u.id)
   const q=tuberculo.getWorldPosition(new T.Vector3())
   mirar(...cama,q.x,q.y,q.z)
   if(!n){
    arrastrar(1,0,-14)
    comprobar(!papa().recogida.unidades.some(v=>v.extraida),'Un arrastre corto sacó una papa')
   }
   arrastrar(6,0,-10)
   if(n<2)comprobar(papa().recogida.unidades[n].extraida,'No se extrajo la papa '+n)
  }
  comprobar(!papa()&&s().cosecha.length===1,'El lote no llegó al canasto')
  comprobar(s().restosOrganicos===1,'Faltan los restos para compost')
  comprobar(e().saldo===antes,'Se volvió a cobrar el collar del kit')
  mundo.guardar()
  const partida=JSON.parse(localStorage.getItem('invernadero.campana.v1'))
  return {unidades:partida.vivero.cosecha[0].unidades.length,libro:partida.herbario.F019.cosecha}
 })
 assert.equal(resultado.unidades,3)
 assert.equal(resultado.libro,1)
 assert.deepEqual(errores,[])
 console.log('Papa TPS · Semilla, riego, cajón, collar reversible, aporca, pala y tres piezas en el canasto verificados.')
}finally{await browser.close()}
