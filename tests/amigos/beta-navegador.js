// node build.js --test --beta && node tests/amigos/beta-navegador.js
// Prueba aislada. Sin tráfico hacia Google, Render ni cuentas de jugadores.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {entorno} from './entorno-beta.js'
const beta=await entorno({juego:'dist/beta-test.html'})
const navegador=await chromium.launch({executablePath:process.env.BROWSER||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const errores=[]
const op=(p,k)=>p.locator('#amistades [data-op="'+k+'"]').first().click()
const campo=(p,k,v)=>p.locator('#amistades [name='+k+']').fill(v)
const enviar=p=>p.locator('#amistades form button:not([type=button])').click()
async function jardinero(i,nombre){
 const p=await navegador.newPage({viewport:{width:1180,height:756}})
 p.on('pageerror',error=>{errores.push(error.message);console.error(error.message)})
 p.setDefaultTimeout(80000)
 await p.addInitScript(()=>{
  let motor
  Object.defineProperty(window,'lab',{get:()=>motor,set:v=>{motor=v;v.paused=true}})
 })
 await p.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url())
  if(u.href==='https://accounts.google.com/gsi/client')return route.fulfill({contentType:'text/javascript',body:`
   let config
   window.google={accounts:{id:{
    initialize(o){config=o},
    renderButton(div){
     const b=document.createElement('button')
     b.textContent='Cuenta simulada'
     b.onclick=()=>config.callback({credential:JSON.stringify({sub:'${nombre}',nonce:config.nonce})})
     div.append(b)
    }
   }}}
  `})
  if(u.origin!==beta.origen)return route.abort()
  const h=await req.allHeaders()
  const r=await beta.enviar(u.pathname,req.postDataJSON(),h.cookie,h.origin??'',h.authorization?.slice(7))
  const headers={'content-type':r.headers['content-type']}
  if(r.headers['set-cookie'])headers['set-cookie']=r.headers['set-cookie'][0]
  return route.fulfill({status:r.status,body:typeof r.body==='string'?r.body:JSON.stringify(r.body),headers})
 })
 await p.goto(beta.origen+'/entrar#'+beta.claves[i])
 await p.locator('#amistades [data-op=registro]').waitFor()
 await p.waitForFunction(()=>!document.querySelector('#amistades').hasAttribute('aria-busy'))
 await op(p,'registro')
 assert.equal(await p.getByText('Crear cuenta con clave').count(),0)
 await campo(p,'nombre',nombre)
 await p.getByText('Cuenta simulada').click()
 const enlace=await p.locator('[aria-label="Enlace de perfil"]').inputValue()
 assert.ok(enlace.startsWith(beta.origen+'/#jardinero='))
 await op(p,'prueba')
 await p.waitForFunction(()=>window.lab?.mundo.activo&&document.querySelector('#germinando').hidden)
 await p.keyboard.press('Escape')
 await p.locator('#portada [data-id=amigos]').click()
 await p.locator('[data-op=copia]').waitFor()
 const copia=p.waitForEvent('download',{timeout:15000})
 await op(p,'copia')
 const f=await copia
 const datos=JSON.parse(await readFile(await f.path(),'utf8'))
 assert.equal(datos.estado.campana.nombre,'Jardín de prueba')
 console.log('Perfil, campaña y descarga correctos para '+nombre)
 return {p,enlace}
}
try{
 const {p:a}=await jardinero(0,'Alba')
 const {p:b,enlace}=await jardinero(1,'Nico')
 await campo(a,'codigo',enlace);await enviar(a);await op(a,'invitar')
 await a.locator('[data-op=cancelar]').waitFor()
 await op(b,'actualizar');await op(b,'aceptar')
 await b.locator('[data-op=escribir]').waitFor()
 await op(a,'actualizar');await op(a,'escribir')
 await campo(a,'asunto','Verde limón')
 await campo(a,'cuerpo','Te regalo mi primera lechuga.')
 await a.locator('[name=lugar]').selectOption('vivero-3')
 await enviar(a);await a.locator('[name=confirmar]').check();await enviar(a)
 await a.locator('[data-op=leer]').waitFor()
 await op(b,'cartas');await op(b,'leer');await op(b,'recibir')
 await b.locator('[role=status]').filter({hasText:'reparto'}).waitFor()
 assert.equal(await b.evaluate(()=>lab.juego.leer().envios.find(v=>v.regalo).regalo.pasaporte.duenos[0].nombre),'Alba')
 assert.deepEqual(errores,[])
 console.log('Invitación, carta con planta y reparto de la beta correctos.')
}catch(e){
 for(const p of navegador.contexts().flatMap(c=>c.pages()))console.log((await p.locator('body').innerText()).slice(-650))
 throw e
}finally{await navegador.close();await beta.cerrar()}
