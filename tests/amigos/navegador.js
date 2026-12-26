// node build.js --test && BROWSER=/usr/bin/chromium node tests/amigos/navegador.js
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {iniciar} from '../../servidor/index.js'
import {semillero} from '../campana/avanzada.js'

const servidor=await iniciar({puerto:0,archivo:':memory:',juego:'dist/test.html'})
const url='http://127.0.0.1:'+servidor.address().port+'/'
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const errores=[]
const captura=async(p,n)=>{if(process.env.CAPTURAS)await p.screenshot({path:'dist/amigos-'+n+'.png'})}
const op=(p,k)=>p.locator('#amistades [data-op="'+k+'"]').first().click()
const campo=(p,k,v)=>p.locator('#amistades [name='+k+']').fill(v)
async function formulario(p){
 await p.locator('#amistades form button:not([type=button])').click()
 await p.waitForFunction(()=>!document.querySelector('#amistades').hasAttribute('aria-busy'))
}
async function jugador(nombre,ancho=1260){
 const p=await navegador.newPage({viewport:{width:ancho,height:760}})
 p.on('pageerror',error=>{errores.push(error.message);console.error(error.message)})
 p.setDefaultTimeout(25000)
 const {almacen}=semillero(undefined,['O001'])
 await p.addInitScript(txt=>{
  if(location.protocol!=='http:')return
  localStorage.setItem('invernadero.campana.v1',txt)
  let v;Object.defineProperty(window,'lab',{get:()=>v,set:x=>{v=x;v.paused=true}})
 },almacen.dato)
 await p.goto(url)
 await p.waitForSelector('#germinando',{state:'hidden',timeout:80000})
 await p.evaluate(()=>{
  const j=lab.juego
  j.abrir(1,j.listar()[0].partida.id)
  lab.menu.abrir('pausa',true)
 })
 await captura(p,'pausa-'+nombre)
 await p.locator('#portada [data-id=amigos]').click()
 await op(p,'registro')
 await campo(p,'nombre',nombre)
 await campo(p,'frase','Mi rincón de lavandas')
 await p.locator('[data-op=avatar]').nth(nombre==='Alba'?2:5).click()
 await formulario(p)
 const clave=await p.locator('[aria-label="Clave privada"]').inputValue()
 await op(p,'guardada')
 const enlace=await p.locator('[aria-label="Enlace de perfil"]').inputValue()
 assert.match(enlace,/#jardinero=[A-F0-9]{12}$/)
 await captura(p,nombre)
 return {p,clave,enlace}
}
try{
 const {p:a,clave}=await jugador('Alba')
 const {p:b,enlace}=await jugador('Nico',390)
 await campo(a,'codigo',enlace);await formulario(a)
 await op(a,'invitar')
 await a.locator('[data-op=cancelar]').waitFor()
 await op(b,'actualizar')
 await b.locator('[data-op=aceptar]').waitFor()
 await captura(b,'invitacion')
 await op(b,'aceptar')
 await b.locator('[data-op=escribir]').waitFor()
 await op(a,'actualizar')
 await a.locator('[data-op=escribir]').waitFor()
 await captura(a,'amistad')
 await op(a,'plantas');await op(a,'pasaporte')
 await captura(a,'pasaporte')
 await op(a,'amigos');await op(a,'escribir')
 await campo(a,'asunto','Te mando mi tagete')
 await campo(a,'cuerpo','¡Cuídalo bien!\n<una flor>')
 await a.locator('[name=lugar]').selectOption('vivero-0')
 await formulario(a)
 await a.locator('[name=confirmar]').check()
 await formulario(a)
 await a.locator('[data-op=leer]').waitFor()
 assert.equal(await a.evaluate(()=>lab.juego.leer().vivero.plantas['vivero-0']),undefined)
 await op(b,'cartas');await op(b,'leer')
 await b.locator('[data-op=recibir]').waitFor()
 assert.equal(await b.locator('article p').innerText(),'¡Cuídalo bien!\n<una flor>')
 await captura(b,'carta')
 await op(b,'recibir')
 await b.locator('[role=status]').filter({hasText:'reparto'}).waitFor()
 assert.equal(await b.evaluate(()=>lab.juego.leer().envios[0].regalo.pasaporte.duenos[0].nombre),'Alba')
 await op(a,'perfil');await op(a,'salir')
 await a.locator('[data-op=sesion]').waitFor()
 await op(a,'sesion');await campo(a,'clave',clave);await formulario(a)
 await a.locator('[data-op=escribir]').waitFor()
 await a.keyboard.press('Escape')
 assert.equal(await a.locator('#amistades').isVisible(),false)
 await a.goto('about:blank')
 await a.goto(enlace)
 await a.locator('#amistades .credencial').filter({hasText:'Nico'}).waitFor({timeout:80000})
 assert.deepEqual(errores,[])
 console.log('Pausa, registro, enlace, amistad, pasaporte, carta con regalo, solicitud a Q-Express y reingreso verificados.')
}catch(err){
 for(const p of navegador.contexts().flatMap(c=>c.pages())){
  console.log((await p.locator('body').innerText()).slice(-650))
  await captura(p,'error-'+p.viewportSize().width)
 }
 throw err
}finally{await navegador.close();servidor.close()}
