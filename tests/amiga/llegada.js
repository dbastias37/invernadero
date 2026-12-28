// node build.js --test && BROWSER=/ruta/a/chromium node tests/amiga/llegada.js
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const ultima=process.env.ULTIMA||'pilar'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-accelerated-2d-canvas','--no-sandbox','--autoplay-policy=no-user-gesture-required']})
try{
 const p=await b.newPage({viewport:{width:864,height:486},offline:true})
 p.setDefaultTimeout(240000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e)})
 p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,200))})
 await p.addInitScript(()=>{let motor;Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})})
 await p.goto(pathToFileURL(process.env.HTML||'dist/test.html').href,{waitUntil:'commit'})
 console.log('Cargando')
 await p.waitForFunction(()=>!!window.lab)
 console.log('Motor listo')
 const esperar=()=>p.locator('#germinando').waitFor({state:'hidden'})
 await esperar();console.log('Listo para jugar')
 await p.evaluate(({perfil,ultima})=>{
  const {juego:j,ir}=lab
  const r=j.accion('nueva',{espacio:1,nombre:'La Dalia',fuente:'jardin',fisica:true})
  if(!r.ok)throw Error(r.mensaje)
  const avance={},mascaras={},capas={}
  for(const k of ['isla','entrada','greda','estantes','cajaSuelo','taller','calle0','calle1','calle2','bolsa0','bolsa3','recoger','vidrio0','vidrio1','vitrina-1','vitrina-2','caja'])avance[k]=1
  for(const k of ['vidrio0','vidrio1',...lab.building.leaves.map((_,i)=>'puerta'+i)])for(const l of ['I','V'])mascaras[k+l]='1'
  for(const k of ['pared0','pared1','pilar0','pilar1','pilar2','pilar3']){mascaras[k]='1';capas[k]={color:[3,0]}}
  const compras={}
  if(ultima==='compost'){delete avance.bolsa0;compras.compostera=1}
  else if(ultima==='caja')delete avance.caja
  else{mascaras.pilar0='0';delete capas.pilar0}
  const mundo={perfil,compras,prologo:{correo:true},obras:{avance,mascaras,capas,decoracion:[],tinte:0,acabado:0}}
  const v=j.accion('bitacora',{id:j.leer().id,mundo})
  if(!v.ok)throw Error(v.mensaje)
  ir('continuar')
 },{perfil:ejemplo.estado.campana.mundo.perfil,ultima})
 await esperar();console.log('Listo para jugar')
 await p.evaluate(v=>{window.capturas=v},!!process.env.CAPTURAS)
 const info=await p.evaluate(ultima=>{
  const {ctrl,mundo:m,amiga:a,scene}=lab
  const c=m.ctx
  window.avanzar=(s,fn=dt=>m.paso(dt))=>{for(let i=0;i<Math.round(s*30);i++)fn(1/30)}
  avanzar(.1)
  if(a.grupo.visible||m.llegada.cine||m.obras.faltas().length!==1)throw Error(JSON.stringify(m.obras.faltas()))
  ctrl.actuators.calle.target=1
  for(let i=0;i<90;i++)ctrl.step()
  scene.updateMatrixWorld(true)
  const apuntar=(x,z,a,h,b)=>{
   Object.assign(ctrl.player,{x,z});c.mirar(a,h,b);m.paso(.016)
   const f=m.obras.foco()
   if(!f?.gesto)throw Error('Sin gesto '+f?.id+' '+f?.texto)
   return f
  }
  if(ultima==='compost'){
   c.equipar('bolsa0')
   const f=apuntar(18.6,6.6,19.76,.6,6.6)
   f.gesto({dx:0,dy:90});f.soltar()
   if(!lab.juego.leer().vivero.compost?.paso)throw Error('Falta compost')
  }else if(ultima==='caja'){
   m.obras.implementos().find(a=>a[0]==='llave')[3]()
   const pos=lab.objects.get('caja').node.localToWorld(new lab.T.Vector3(0,.17,0))
   const f=apuntar(pos.x-1.13,pos.z,pos.x,pos.y,pos.z)
   for(let i=0;i<3;i++)f.gesto({dx:58,dy:0,dt:.02,inicio:!i})
   f.soltar()
  }else{
   m.obras.implementos().find(a=>a[0]==='rodillo')[3]()
   let f
   for(const h of [.42,2.29]){
    f=apuntar(-1.65,.2,-.21,h,.2)
    f.gesto({dx:33,dy:20,inicio:h<1,dt:.02})
   }
   f.soltar()
  }
  if(m.obras.faltas().length)throw Error(m.obras.faltas().join(' · '))
  m.paso(.02)
  return [m.llegada.cine,m.enModal,a.grupo.visible]
 },ultima)
 assert.deepEqual(info,[true,true,false])
 console.log('Última tarea verificada',ultima)
 const foto=async(nombre,segundos)=>{
  const pos=await p.evaluate(s=>{
   avanzar(s)
   const {mundo:m,amiga:a,ctrl}=lab
   if(window.capturas)lab.draw(0)
   else if(!m.enModal)ctrl.update()
   lab.musica.iniciar()
   lab.musica.escena(8,lab.juego.leer(),m)
   if(!m.enModal)lab.hud.paso(lab.juego.leer(),lab.clock,false,m.pista())
   lab.hud.visible(!m.enModal)
   return [m.llegada.fase,m.llegada.cine,a.grupo.visible,ctrl.hover,ctrl.actuators.calle.t,a.gato.position.toArray()]
  },segundos)
  console.log(nombre,pos)
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.jpg'})
 }
 for(const [i,s] of [2,2.6,2.5,2.1,1.53,2.36,2.5].entries())await foto('vereda'+i,s)
 assert.deepEqual(await p.evaluate(()=>{
  avanzar(4)
  return [lab.mundo.llegada.fase,lab.amiga.grupo.visible,lab.ctrl.actuators.calle.t,lab.ctrl.pick().door]
 }),['puerta',false,0,'calle'])
 await p.keyboard.press('e')
 console.log('apertura',await p.evaluate(()=>{
  for(let i=0;i<90;i++)lab.ctrl.step()
  lab.mundo.paso(.01)
  return lab.ctrl.actuators.calle
 }))
 for(const [i,s] of [1.6,1.55,2.13,2.55].entries())await foto('interior'+i,s)
 assert.deepEqual(await p.evaluate(()=>[lab.mundo.llegada.fase,lab.amiga.grupo.visible,lab.mundo.rueda.abierta]),['caricia',true,true])
 assert.match(await p.locator('#implementos .detalleAmiga').innerText(),/Bigotes/)
 await p.waitForFunction(()=>lab.musica.pista==='Mi primera clienta',null,{timeout:10000})
 await p.keyboard.press('Enter')
 await p.evaluate(()=>{
  const {mundo:m,amiga:a}=lab
  avanzar(.4,dt=>{m.paso(dt);a.paso(dt)})
  if(m.llegada.fase!=='foto'||a.id!=='caricia')throw Error('Falta caricia '+a.id)
  avanzar(3.4,dt=>{m.paso(dt);a.paso(dt)})
  m.tecla('KeyF',{})
  m.ctx.mirar(2,5,1)
  lab.draw(.01)
  if(!m.camara.activa||document.querySelector('#visorFoto .sujeto').textContent!=='Encuadra a Amiga')throw Error('Encuadre incorrecto')
  m.ctx.mirar(...a.retrato.toArray())
  lab.draw(.01)
  if(!document.querySelector('#visorFoto .sujeto').textContent.includes('listo'))throw Error('No aparece en el visor')
  m.camara.disparar()
  lab.draw(.01)
  const e=lab.juego.leer(),foto=e.mundo.prologo.amiga
  if(!foto.jpeg||foto.jpeg!==e.album.at(-1).jpeg||foto.fase!=='correo')throw Error('No se adjuntó la foto')
  const pc=m.prologo.pc
  const ojo=pc.pantalla.localToWorld(new lab.T.Vector3(0,0,1))
  Object.assign(lab.ctrl.player,{x:ojo.x,z:ojo.z})
  m.ctx.mirar(...pc.pantalla.localToWorld(new lab.T.Vector3()).toArray())
  m.paso(.01)
  m.tecla('KeyE',{})
  if(m.prologo.modal!=='pc')throw Error('Sin acceso al PC '+lab.ctrl.hover)
 })
 await p.keyboard.press('Enter')
 await p.keyboard.press('m')
 await p.keyboard.press('r')
 // Esperar a que se pinte la foto en el borrador, incluso al usar renderizado por software.
 await p.waitForFunction(()=>{
  const lienzo=lab.mundo.prologo.catalogo.escritorio.pagina
  const b=lienzo.getContext('2d')
  const {data}=b.getImageData(Math.round(lienzo.width*.72),Math.round(lienzo.height*.32),10,10)
  return data.some((v,i)=>i%4!==3&&v<220)
 },null,{timeout:30000})
 if(process.env.CAPTURAS){
  const imagen=await p.evaluate(()=>lab.mundo.prologo.catalogo.escritorio.pagina.toDataURL('image/jpeg'))
  const {writeFileSync}=await import('node:fs')
  writeFileSync(process.env.CAPTURAS+'/correo.jpg',Buffer.from(imagen.split(',')[1],'base64'))
 }
 await p.keyboard.press('Enter')
 assert.deepEqual(await p.evaluate(()=>{
  const {mundo:m,juego:j}=lab
  if(m.enModal||m.llegada.fase!=='enviado')throw Error('El envío no devolvió el control')
  lab.musica.escena(8,j.leer(),m)
  m.rueda.abrirTactil()
  m.prologo.paso(27)
  m.rueda.cerrar()
  if(m.ctx.datos.prologo.amiga.espera!==24)throw Error('Contó tiempo en un menú')
  m.prologo.paso(12)
  if(m.llegada.fase!=='enviado'||lab.musica.pista==='Mi primera clienta')throw Error('No se reanudó la jornada')
  m.prologo.paso(13)
  const mensaje=document.querySelector('.cata-tel p').textContent
  if(!mensaje.includes('bigotes')||document.querySelector('[data-elige=voz]'))throw Error('Mensaje incorrecto '+mensaje)
  m.prologo.paso(15)
  return [m.llegada.fase,j.leer().mundo.prologo.historial.filter(t=>t===mensaje).length,!!j.leer().mundo.prologo.foto]
 }),['respuesta',1,false])
 assert.deepEqual(errores,[])
 console.log('Encuentro, rueda, fotografía, correo y respuesta verificados.')
}finally{await b.close()}
