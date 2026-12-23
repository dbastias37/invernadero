import {diaDeFeria} from '../../src/feria/practica.js'
import {alto} from '../../src/feria/catalogo.js'
import {comprobarEncaje} from '../../src/feria/pilas.js'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1200,height:750},offline:true})
const errs=[]
page.on('pageerror',e=>{console.error(e.stack);errs.push(e)})
page.on('console',e=>{if(e.type()==='error')errs.push(e.text().slice(0,220))})
page.setDefaultTimeout(90000)
await page.addInitScript(()=>{localStorage.setItem('invernadero.preferencias.v2',JSON.stringify({calidad:90,teclas:{},quieto:true}));requestAnimationFrame(function pausa(){if(!window.lab)return requestAnimationFrame(pausa);lab.paused=true})})
const ev=(fn,p)=>page.evaluate(fn,p)
const listo=()=>page.locator('#germinando').waitFor({state:'hidden'})
async function instalar(){
await ev(()=>{
 const {T,ctrl,mundo,juego,scene,objects,camera}=lab
 window.tick=()=>{scene.updateMatrixWorld(true);ctrl.update();mundo.paso(.03);return [mundo.pista().texto,mundo.pista().objetivo,ctrl.pick()?.o?.id,ctrl.moving?.id,mundo.ctx.util]}
 window.mirar=(x,z,cx,cy,cz)=>{Object.assign(ctrl.player,{x,z,bob:0,side:0});mundo.ctx.mirar(cx,cy,cz);return tick()}
 window.miraObj=(id,x,z,dx,dy,dz)=>{const o=objects.get(id);const v=o.node.localToWorld(new T.Vector3(dx,dy,dz));return mirar(x,z,v.x,v.y,v.z)}
 window.tecla=k=>{for(const t of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(t,{code:k,key:k.replace(/Key|Digit/,''),bubbles:true,cancelable:true}));return tick()}
 window.miraBalanza=()=>{const q=mundo.cosechas.mesa.g.localToWorld(new T.Vector3(0,.1,.18));return mirar(q.x+1.1,q.z+.12,q.x,q.y,q.z)}
 window.transito=()=>{for(let i=0;i<182;i++){lab.barrio.paso(.12,juego.leer());for(let k=0;k<14;k++)ctrl.step()}return lab.barrio.listo}
 window.miraCaja=()=>miraObj('caja',7.87,5.27,0,.2,0)
 window.arrastrar=(dy,dx=0)=>{const canvas=mundo.ctx.canvas;canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy,buttons:1}));window.dispatchEvent(new MouseEvent('mouseup',{button:0}));return tick()}
 window.f=()=>juego.leer().vivero.feria
 window.bandeja=i=>objects.get('cosechera-'+i)
 window.pila=()=>[1,2,3,4,5].map(i=>{
  const o=bandeja(i),frente=o.node.getWorldDirection(new T.Vector3())
  return {id:o.id,padre:o.parent?.id??null,nivel:o.level,pos:o.node.position.toArray(),giro:o.node.rotation.y,
   orientacion:Math.atan2(frente.x,frente.z),color:o.color,dentro:f().bandejas[i].dentro,
   visible:o.node.visible&&o.node.parent===(o.parent?.node||scene)}
 })
})
}
try{
await page.goto(pathToFileURL('dist/test.html').href,{timeout:90000})
await listo()
await page.locator('[data-id="tutorial"]').click()
await page.locator('[data-id="feria"]').click()
await listo()
await page.waitForFunction(()=>lab.mundo.activo)
await instalar()
assert.match(await ev(()=>tick()[0]),/Naranja 12\/12/)
const alturas=await ev(()=>{
 const caja=bandeja(2),u={id:'prueba-altura',clave:'F019',vida:1,gramos:149}
 const papa=caja.llenar([u])
 const repetida=caja.llenar([u])
 const modelo=caja.caja.getObjectByName('Cosecha 2.0 · F019')
 const medida=modelo.parent.position.y+modelo.geometry.boundingBox.max.y*modelo.parent.scale.y
 const alta=caja.llenar([{...u,clave:'F003'}])
 const vacia=caja.llenar(f().bandejas[2].unidades)
 return {papa,repetida,medida,alta,vacia}
})
assert.equal(alturas.papa,alturas.medida)
assert.equal(alturas.repetida,alturas.papa)
assert.ok(alturas.papa>0&&alturas.papa<alto&&alturas.alta>alto)
assert.equal(alturas.vacia,0)
const encajar=alturaCarga=>comprobarEncaje([{alturaCarga}],[{}],b=>b)
assert.equal(encajar(alturas.papa),undefined)
assert.match(encajar(alturas.alta),/sobresale/)
console.log('Altura real de la cosecha para el apilado',alturas)
const cobro=await ev(()=>{
 const caja=()=>lab.juego.leer().saldo
 const antes=caja(),n=lab.juego.leer().cliente.n
 for(let i=0;i<n;i++)tecla('KeyE')
 const enBolsa=f().bolsa.unidades.length
 miraBalanza();tecla('KeyE')
 const {peso,total}=f().bolsa
 tecla('KeyE');const llego=transito()
 const texto=miraCaja()[0]
 arrastrar(-90);arrastrar(-90)
 return {enBolsa,peso,total,llego,texto,abonado:caja()-antes,resto:f().puestos.baldes.cubos[2].length,bolsa:!!f().bolsa}
})
assert.match(cobro.texto,/Entregar y cobrar/)
assert.deepEqual({...cobro,texto:''},{enBolsa:4,peso:628,total:1061,llego:true,texto:'',abonado:1061,resto:8,bolsa:false})
console.log('Venta al peso, ruta del cliente y boleta',cobro)
const bultos=await ev(()=>{
 window.roja=()=>miraObj('cosechera-2',-2.33,3.05,0,.03,0)
 window.naranjas=()=>miraObj('feria-baldes',-1.4,2.62,-.301,1.18,-.048)
 naranjas();tecla('KeyT');roja();tecla('KeyE')
 const carga=f().bandejas[2].unidades.length
 const libre=!lab.ctrl.moving&&!lab.mundo.ctx.util
 tecla('KeyE');naranjas();tecla('KeyE')
 const mano=lab.ctrl.moving?.id
 tecla('KeyQ')
 miraObj('cosechera-0',-2.64,2.72,0,.13,0);tecla('KeyR')
 mirar(-2.09,2.81,-1.09,0,2.45);tecla('KeyE')
 const retirado=!f().bandejas[0].puesto
 tecla('KeyE');miraObj('feria-inclinado',-2.64,2.72,0,.46,.31);tecla('KeyE')
 return {carga,libre,mano,retirado,encajado:lab.objects.get('cosechera-0').parent?.id,total:f().bandejas[0].unidades.length}
})
assert.deepEqual(bultos,{carga:1,libre:true,mano:'cosechera-2',retirado:true,encajado:'feria-inclinado',total:12})
console.log('Traslado por unidad y por bandeja',bultos)
const macetas=await ev(()=>{
 const padre=lab.objects.get('cosechera-2'),vacia=lab.objects.get('vivero-0'),plantada=lab.objects.get('vivero-4')
 const antes=lab.juego.leer().vivero.plantas[plantada.id]?.id
 for(const o of [vacia,plantada]){
  lab.ctrl.begin(o)
  miraObj(padre.id,-2.33,3.05,o===vacia?-.24:.24,.03,.14);tecla('KeyE')
 }
 const n=f().bandejas[2].macetas
 roja();tecla('KeyR')
 const juntas=[vacia,plantada].every(o=>o.node.parent===padre.node&&o.parent===padre)
 const tomando=lab.ctrl.moving?.id
 const {arms}=lab.ctrl
 arms.scene.updateMatrixWorld(true)
 const agarre=padre.node.parent===arms.spin&&!padre.shade.visible&&
  arms.hands.filter(h=>h.root.visible&&h.cuff.matrixWorld.elements.every(Number.isFinite)).length===2
 tecla('KeyQ')
 const retiro=miraObj(plantada.id,-2.33,3.05,0,.091,0)
 tecla('KeyE')
 const id=lab.ctrl.moving?.id
 tecla('KeyQ')
 const despues=lab.juego.leer().vivero.plantas[plantada.id]?.id
 return {n,juntas,tomando,agarre,id,planta:!!antes&&antes===despues,pista:retiro[0]}
})
console.log('Maceta vacía y sembrada',macetas)
assert.deepEqual({...macetas,pista:''},{n:2,juntas:true,tomando:'cosechera-2',agarre:true,id:'vivero-4',planta:true,pista:''})
const compost=await ev(()=>{
 const restos=()=>lab.juego.leer().vivero.restosOrganicos||0,antes=restos()
 for(let i=0;i<3;i++)lab.juego.accion('vivero',{orden:{tipo:'tiempo',segundos:180}})
 miraObj('feria-baldes',-1.4,2.62,-.301,.65,.355)
 const texto=tick()[0];tecla('KeyE')
 const carga=f().bolsa?.unidades.length
 const pista=mirar(18.45,6.61,19.76,.7,6.6)[0]
 tecla('KeyE')
 return {texto,carga,pista,abono:restos()-antes,bolsa:!!f().bolsa,resto:f().puestos.baldes.cubos[0].length}
})
console.log('Compostera',compost)
assert.equal(compost.abono,1);assert.equal(compost.resto,9);assert.equal(compost.bolsa,false)
assert.equal(await ev(()=>localStorage.getItem('invernadero.campana.v1')),null)
assert.deepEqual(errs,[])
// Una campaña distinta comienza con el despacho de madera sin montar.
const estado=diaDeFeria()
const feria=estado.vivero.feria
estado.campana.id='jornada-feria-prueba'
const colores=['coral','bosque','miel','azul','uva','coral','carbon']
feria.bandejas=colores.map((color,i)=>({id:'cosechera-'+i,color,macetas:0,dentro:true,unidades:[]}))
delete feria.puestos.baldes
Object.assign(feria.puestos.inclinado,{x:-1.25,z:.9,paso:-1})
await ev(e=>localStorage.setItem('invernadero.campana.v1',JSON.stringify(e)),estado)
async function reanudar(){
await page.reload({timeout:90000})
await listo()
await page.locator('[data-id=campanas]').click()
await page.locator('[data-id=espacio1]').click()
await listo()
await page.waitForFunction(()=>lab.mundo.activo)
await instalar()
}
await reanudar()
const armado=await ev(()=>{
 const a=[]
 const apuntar=()=>miraObj('feria-inclinado',-1.28,2.57,0,.2,0)
 a.push(apuntar()[0],tecla('KeyE')[0],tecla('KeyR')[0])
 a.push(mirar(-2.5,3.25,-2.6,0,1.25)[0],tecla('KeyE')[0])
 const o=lab.objects.get('martillo')
 if(o.prologoInactivo||!o.node.visible)throw Error('Falta el martillo del envío')
 lab.ctrl.begin(o)
 for(let i=0;i<4;i++){
  const r=miraObj('feria-inclinado',-1.39,1.26,0,.14-.028*i,0)
  a.push(r[0],arrastrar(96)[0],f().puestos.inclinado.paso)
 }
 tecla('KeyQ')
 return [a,f().puestos.inclinado]
})
console.log('Armado',armado)
assert.equal(armado[1].paso,4)
assert.equal(armado[1].a,Math.PI/2)
assert.equal(armado[1].x,-2.6)
const apilado=await ev(()=>{
 const {ctrl}=lab,base=bandeja(1),{x,z}=base.node.position
 const mirarNivel=i=>miraObj(bandeja(i).id,x,z+.7,0,.09,.295)
 for(let i=2;i<=5;i++){
  ctrl.begin(bandeja(i))
  // Primero, cuatro centímetros por fuera del borde. Luego, el costado
  // de la base, para que el imán busque siempre el último nivel libre.
  if(i===2)miraObj(base.id,x,z+.7,0,0,.335)
  else mirarNivel(1)
  const pista=tecla('KeyE')
  if(ctrl.moving||bandeja(i).parent!==bandeja(i-1))throw Error('No encajó el nivel '+i+' · '+pista)
 }
 const inicial=pila()
 ctrl.begin(bandeja(6));mirarNivel(5);tecla('KeyE')
 const sexta=ctrl.moving===bandeja(6)&&!ctrl.destination(ctrl.moving)
 tecla('KeyQ')
 const tomar=(i,k)=>{
  mirarNivel(i);tecla(k)
  const grupo=[1,2,3,4,5].filter(j=>ctrl.arms.spin.getObjectByName(bandeja(j).id))
  tecla('KeyQ')
  return grupo
 }
 const una=tomar(5,'KeyE'),tres=tomar(3,'KeyE'),cinco=tomar(5,'KeyR')
 const devueltas=JSON.stringify(pila())===JSON.stringify(inicial)
 mirarNivel(5);tecla('KeyR')
 const peaton=lab.barrio.transeuntes[0]
 mirar(peaton.x,peaton.z-1.35,peaton.x,0,peaton.z);tecla('KeyE')
 if(ctrl.moving!==base||ctrl.destination(base))throw Error('La pila atravesó a un peatón')
 mirar(-2.84,6.35,-2.84,0,7.7);tecla('KeyR');arrastrar(0,180);tecla('KeyE')
 if(ctrl.turning||ctrl.moving!==base)throw Error('El giro soltó la pila antes de confirmar')
 tecla('KeyE')
 if(ctrl.moving)throw Error('No se pudo apoyar la pila en la vereda')
 return {sexta,una,tres,cinco,devueltas,distribucion:pila()}
})
const {distribucion,...acciones}=apilado
assert.deepEqual(acciones,{sexta:true,una:[5],tres:[3,4,5],cinco:[1,2,3,4,5],devueltas:true})
const [x,y,z]=distribucion[0].pos
assert.ok(Math.abs(x+2.84)<1e-6&&y===0&&Math.abs(z-7.7)<1e-6)
for(const [i,{orientacion,giro,...fila}] of distribucion.entries()){
 assert.ok(Math.abs(orientacion+Math.PI/2)<1e-6)
 assert.ok(Math.abs(giro-(i?0:-Math.PI/2))<1e-6)
 assert.deepEqual(fila,{id:'cosechera-'+(i+1),padre:i?'cosechera-'+i:null,nivel:i?1:0,
  pos:i?[0,alto,0]:[x,y,z],color:colores[i+1],dentro:false,visible:true})
}
console.log('Encaje, límite de cinco, selección por nivel, devolución y giro en la vereda',acciones)
const guardado=await ev(()=>{
 const {ctrl,objects}=lab,planta=objects.get('vivero-4'),caja=objects.get('cosechera-0')
 ctrl.begin(caja);mirar(-1.3,2.9,-1.02,0,1.77);tecla('KeyE')
 if(ctrl.moving)throw Error('No se pudo apoyar la caja en la vereda')
 ctrl.begin(planta);miraObj('cosechera-0',-1.35,2.92,.21,.04,0);tecla('KeyE')
 if(planta.parent!==caja)throw Error('No se apoyó la maceta')
 lab.mundo.guardar()
 return [caja.node.position.toArray(),planta.node.position.toArray(),lab.juego.leer().vivero.plantas[planta.id].id]
})
await reanudar()
const recuperado=await ev(()=>{
 const planta=lab.objects.get('vivero-4'),caja=lab.objects.get('cosechera-0')
 if(planta.parent!==caja||!caja.node.visible||f().bandejas[0].macetas!==1||f().puestos.inclinado.paso!==4)throw Error('Falta parte de la distribución')
 return [caja.node.position.toArray(),planta.node.position.toArray(),lab.juego.leer().vivero.plantas[planta.id].id]
})
assert.deepEqual(recuperado,guardado)
assert.deepEqual(await ev(()=>pila()),distribucion)
console.log('Recarga de distribución, puesto y maceta con planta OK')
assert.deepEqual(errs,[])
}finally{await browser.close()}
