// BROWSER=/ruta/chromium node tests/menu/identidad.js
// Prueba las fichas y la interfaz sin exigir una GPU ni modificar campañas.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {icono} from '../../src/menu/dibujo.js'
const {outputFiles}=await build({bundle:true,write:false,loader:{'.css':'text','.woff2':'dataurl','.webp':'dataurl'},define:{__TEST__:'true',__DEMO__:'false',__BETA__:'false'},stdin:{resolveDir:process.cwd(),contents:`
 import {instalarTipos} from './src/menu/tipos.js'
 import {crearHUD} from './src/menu/hud.js'
 import {grupo,paso} from './src/misiones/lista.js'
 import {nuevo} from './src/cuidados/ficha.js'
 import {catalogo} from './src/vivero/catalogo.js'
 import menu from './src/menu/estilo.css'
 import gestos from './src/menu/gestos.css'
 import tablero from './src/menu/tablero.css'
 import mirada from './src/mirada/ficha.css'
 import misiones from './src/misiones/panel.css'
 import {estilo} from './src/tactil/estilo.js'
 const css=document.createElement('style')
 css.textContent=menu+gestos+tablero+mirada+misiones+estilo
 document.head.append(css)
 window.listo=instalarTipos(document)
 const prefs={hud:100,ayudas:true,quieto:true},ctrl={player:{x:11,z:8},ajustes:{},actuators:{}}
 const hud=crearHUD({accion:()=>{},opciones:{prefs,tecla:k=>k.slice(3)},ctrl,objects:new Map()})
 const tareas=[grupo('riego','Cuida tus plantas',[paso('Riega la lavanda inglesa'),paso('Examina la lechuga'),paso('Riega el tomate')])]
 const e={dia:4,nombre:'Jardín de Cata',restaurada:true,abierta:false,saldo:86750,mercado:{xp:85}}
 window.claves=catalogo.map(p=>p.clave)
 window.apuntar=(zona,clave='O021',escala=100,clima='sol')=>{
  prefs.hud=escala
  const p={id:1,clave,lugar:'sector-3',manual:true,edad:7,salud:94,agua:9}
  p.cuidados={...nuevo(p),N:67,P:48,K:72,micro:58,estres:12}
  e.vivero={plantas:{[p.lugar]:p}}
  const pista={texto:'Clic para inspeccionar · F Cámara',planta:true,movimiento:'clic',misiones:()=>tareas}
  if(zona)pista.mirada={zona,p,titular:p}
  hud.paso(e,{hour:10.25,clima:{tipo:clima,nombre:clima==='sol'?'Soleado':'Lluvia',agua:0}},false,pista)
  hud.visible(true)
 }
`}})
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
try{
 const fondo=(await readFile('capturas/web/bancal.webp')).toString('base64')
 for(const tactil of [false,true]){
  const p=await b.newPage({offline:true,hasTouch:tactil,isMobile:tactil})
  const errores=[]
  p.on('pageerror',e=>errores.push(e.message))
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body class="'+(tactil?'modoTactil':'')+'" style="margin:0;background:url(data:image/webp;base64,'+fondo+') center/cover no-repeat;height:100vh"></body>')
  await p.addScriptTag({content:outputFiles[0].text})
  await p.evaluate(()=>window.listo)
  assert.deepEqual(await p.evaluate(()=>[...document.fonts].filter(f=>/^(JardinHoja|DMInvernadero)$/.test(f.family)).map(f=>f.status)),['loaded','loaded','loaded'])
  const ficha=p.locator('.mirada .ficha:not([hidden])')
  const vistas=tactil?[[844,390],[393,852],[640,360]]:[[1600,900],[1366,768],[1024,600],[800,450],[390,844]]
  for(const [width,height] of vistas){
   await p.setViewportSize({width,height})
   for(const zona of ['planta','tierra']){
    await p.evaluate(z=>apuntar(z),zona)
    if(process.env.CAPTURAS)await p.screenshot({path:'dist/iv-'+width+'-'+zona+'.jpg',quality:90})
    assert.equal(await ficha.getAttribute('data-zona'),zona)
    assert.equal(await ficha.locator('.grabado').count(),1)
    assert.match(await ficha.innerText(),zona==='planta'?/Lavanda inglesa.*94%.*Mira la tierra/s:/Tierra.*9%.*Nitrógeno.*67%/s)
    const r=await ficha.boundingBox()
    assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height&&(r.x>width/2||r.y+r.height<height/2),JSON.stringify({width,height,r}))
   }
  }
  await p.setViewportSize({width:1440,height:810})
  if(!tactil){
   assert.equal(await p.locator('#tablero .tarea li:visible').count(),1)
   assert.match(await p.locator('.meta').innerText(),/Inspeccionar/)
   const fallos=await p.evaluate(()=>{
    const fallos=[]
    for(const clave of claves){
     apuntar('planta',clave,140)
     const el=document.querySelector('.mirada .planta')
     const r=el.getBoundingClientRect()
     if(!el.querySelector('.grabado')||r.left<=innerWidth/2||r.bottom>innerHeight||r.top<0||el.scrollWidth>el.clientWidth+1)fallos.push(clave)
    }
    return fallos
   })
   assert.deepEqual(fallos,[])
   for(const [width,height] of [[1056,640],[640,360],[390,844]]){
    await p.setViewportSize({width,height})
    await p.keyboard.down('h')
    const guia=p.locator('#tablero .guia')
    assert.equal(await guia.isVisible(),true)
    const pagina=width>730?guia.locator('.textoGuia'):guia
    const r=await pagina.boundingBox()
    assert.ok(r.y>=0&&r.y+r.height<=height)
    await p.mouse.move(8,8)
    await p.mouse.wheel(0,300)
    await p.waitForFunction(el=>el.scrollTop>0,await pagina.elementHandle(),{timeout:3000})
    await p.keyboard.up('h')
    assert.equal(await guia.isVisible(),false)
   }
  }
  await p.evaluate(()=>apuntar(null,'F001',100,'lluvia'))
  assert.equal(await ficha.count(),0)
  // Al empezar a llover aún no caen gotas, pero el reloj ya anuncia lluvia.
  const trazo=await p.locator('.estado .tiempo svg path').getAttribute('d')
  assert.ok(icono('lluvia').includes('d="'+trazo+'"'))
  assert.deepEqual(errores,[])
  await p.close()
 }
 console.log('Identidad de Invernadero · catálogo, planta, suelo, fuentes locales y clima en PC y táctil OK')
}finally{await b.close()}
