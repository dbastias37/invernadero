// node build.js --test && BROWSER=/ruta/chromium node tests/obras/restauracion.js
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-accelerated-2d-canvas','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:600,height:360},offline:true})
 p.setDefaultTimeout(180000)
 const errores=[]
 p.on('pageerror',e=>{errores.push(e.message);console.error(e)})
 await p.addInitScript(()=>{let motor;Object.defineProperty(window,"lab",{get:()=>motor,set:v=>{motor=v;v.paused=true}})})
 await p.goto(pathToFileURL(process.env.HTML||'dist/test.html').href,{waitUntil:'commit'})
 await p.waitForFunction(()=>!!window.lab)
 const informe=await p.evaluate(()=>{
  lab.paused=true
  const {juego:j,ctrl,mundo:m,menu,vivero,objects,building}=lab
  const {ctx:c,galeria:g,obras:o}=m
  menu.ocultar()
  const exigir=(ok,msg)=>{if(!ok)throw Error(msg)}
  j.accion('nueva',{espacio:1,nombre:'La Dalia',fuente:'jardin',fisica:true})
  ctrl.seleccionar(j.leer().id);vivero.seleccionar(j.leer());m.iniciar(null);m.prologo.cerrar()
  const d=c.datos.obras
  const ver=(x,z,a,h,b)=>{
   Object.assign(ctrl.player,{x,z});c.mirar(a,h,b);m.paso(.016)
   return o.foco()
  }
  const equipar=id=>{c.equipar(null);o.implementos().find(v=>v[0]===id)[3]()}
  const gesto=(f,inicio=false)=>{exigir(f?.gesto,'Sin gesto '+f?.id+' '+f?.texto);f.gesto({dx:33,dy:20,inicio,dt:.02})}
  const pasar=(id,puntos)=>{
   let fin
   for(const [i,args] of puntos.entries()){
    const f=ver(...args)
    exigir(f?.id===id,'Buscaba '+id+', recibió '+f?.id+' '+f?.texto)
    gesto(f,!i);fin=f
   }
   fin.soltar?.()
   exigir(d.mascaras[id]&&d.mascaras[id]!=='0','Sin avance '+id)
  }
  const isla=objects.get('isla-1')
  ver(3.7,4.4,3.71,.45,2.67)
  ctrl.begin(isla);ctrl.player.z+=1.33;ctrl.relocate();ctrl.cancel();m.paso(.02)
  exigir(!d.avance.moverIsla,'Cancelar contó como mover')
  ver(3.7,4.4,3.71,.45,2.67)
  ctrl.begin(isla);ctrl.player.z+=1.33;ctrl.relocate();ctrl.commit();m.paso(.02)
  exigir(!ctrl.moving&&d.avance.moverIsla,'No se pudo mover la isla')
  equipar('escoba')
  const centros={isla:[3.48,2.58],estantes:[6.18,1.87],entrada:[1.94,4.77],greda:[3.62,7.48],cajaSuelo:[5.49,4.72],taller:[6.03,7.39],calle0:[-2.4,1.74],calle1:[-2.4,4.8],calle2:[-2.4,7.86]}
  const barrer=(id,[x,z]=centros[id])=>{
   const f=ver(x,z+(id==='isla'?-.91:1.02),x,0,z)
   exigir(f?.id===id&&f.gesto,'Sin escoba en '+id+' · '+f?.id+' · '+f?.texto)
   f.gesto({dx:-186,dy:0,inicio:true,dt:.02})
   f.soltar()
   for(let i=0;i<32;i++)m.paso(.05)
  }
  for(const id of Object.keys(centros)){
   barrer(id)
   exigir(d.barrido[id]&&d.avance[id]>0&&d.avance[id]<.3,'Una pasada sólo barre lo que toca en '+id)
  }
  const previo=d.barrido.calle0,otra=d.avance.calle1
  barrer('calle0',[-2.4,3.24])
  exigir(d.barrido.calle0!==previo&&d.avance.calle1>otra,'No avanzó a ambos lados del límite')
  const despues=d.avance.calle1
  barrer('calle0',[-2.4,3.24])
  exigir(d.avance.calle1===despues,'Repetir sobre piso limpio sumó avance')
  for(let fila=0;fila<7;fila++)for(let k=0;k<3&&d.avance.calle1!==1;k++){
   barrer('calle1',[-3.72+k*1.32,3.48+fila*.44])
  }
  exigir(d.mascaras.calle1==='1'&&!d.barrido.calle1,'Quedó tierra en la vereda '+d.avance.calle1)
  exigir(d.avance.calle1===1&&d.avance.calle0<.5,'Se completó una zona sin barrerla')
  const pisos=o.trabajos(true)[1]
  exigir(pisos.length===2&&pisos[1].nombre==='Frontis'&&pisos[1].avance>.33&&pisos[1].avance<1,'Falta el avance exterior')
  exigir(pisos[1].destino.z<3.27,'La guía no apunta a los restos que quedan')
  equipar('rodillo')
  for(const [i,z] of [.2,3.68,5.92,9.4].entries())pasar('pilar'+i,[.69,1.65].map(h=>[-1.65,z,-.21,h,z]))
  pasar('pilar0',[.42,2.29].map(h=>[-1.65,.2,-.21,h,.2]))
  exigir(d.mascaras.pilar0==='1','Pilar sin terminar')
  pasar('pared0',[3.1,3.84].map(x=>[3.4,1.6,x,2,.018]))
  equipar('plumilla')
  for(const [i,l] of building.leaves.entries()){
   for(const s of [1,-1]){
    const z=l.z+l.s*l.w/2,x=l.x+s*1.5,id='puerta'+i+(s===1?'I':'V')
    const f=ver(x,z,l.x,1.25,z)
    exigir(f?.id==='mojar'+id,'Rociador '+f?.id+' '+id)
    exigir(f.usar&&!d.avance[f.id],'La cara debe empezar seca')
    if(i===0&&s===1){
     m.tecla('KeyE',{})
     for(let j=0;j<8;j++)m.paso(.05)
     m.tecla('KeyQ',{})
     for(let j=0;j<24;j++)m.paso(.05)
     exigir(!d.avance[f.id]&&!c.util,'Cancelar no debe mojar el vidrio ni devolver la herramienta')
     equipar('plumilla')
     ver(x,z,l.x,1.25,z)
    }
    exigir(m.tecla('KeyE',{}),'Falta el acceso de la plumilla')
    for(let j=0;j<8;j++)m.paso(.05)
    exigir(o.foco().texto.includes('1/2')&&!o.foco().gesto,'La primera descarga no permite barrer')
    m.tecla('KeyE',{})
    for(let j=0;j<8;j++)m.paso(.05)
    exigir(o.foco().texto.includes('2/2')&&!d.avance[f.id],'Debe terminar la segunda descarga')
    for(let j=0;j<9;j++)m.paso(.05)
    exigir(c.util==='plumilla'&&d.avance[f.id]===1,'No volvió la plumilla')
    pasar(id,[.64,1.57].map(h=>[x,z,l.x,h,z]))
   }
  }
  ctrl.actuators.calle.target=1
  for(let i=0;i<80;i++)ctrl.step()
  const l=building.leaves[0],punto=l.leaf.localToWorld(new lab.T.Vector3(.013,1,0))
  const ojo=l.leaf.localToWorld(new lab.T.Vector3(1.14,1,0))
  exigir(ver(ojo.x,ojo.z,punto.x,1,punto.z)?.id==='puerta0I','La suciedad no siguió a la bisagra')
  c.equipar(null)
  const elegir=id=>g.opciones().find(a=>a[0]===id)[3]()
  for(const [i,id] of ['riego','germinar','luna','valle','amapola'].entries()){
   elegir(id);ver(1+i,7.6,1+i,1.85,9.57);g.foco().usar()
   exigir(d.marcos.length===i+1,'Falta marco '+id)
  }
  ver(5,7.6,5,1.85,9.57);g.foco().usar()
  exigir(d.marcos.length===4,'No se pudo retirar el cuadro')
  c.equipar(null)
  for(const [i,id] of ['estante-bajo','estante-alto'].entries()){
   elegir(id);ver(.95,6,.95,.01,7.44);exigir(!g.foco()?.usar,'Se superpone a la vitrina')
   ver(2.06+2*i,6,2.06+2*i,.01,7.44);g.foco().usar()
   exigir(objects.get(id).node.visible,'No se pudo instalar '+id)
  }
  const maceta=objects.get('grafito')
  ctrl.begin(maceta)
  ver(2.06,6.16,2.06,.745,7.44)
  ctrl.commit()
  exigir(maceta.parent?.id==='estante-bajo','La repisa no admite la maceta')
  const avance=d.barrido.calle0
  m.guardar();m.salir();ctrl.seleccionar(j.leer().id);m.iniciar(null);m.prologo.cerrar()
  exigir(c.datos.obras.barrido.calle0===avance&&c.datos.obras.avance.calle1===1&&c.datos.obras.marcos.length===4&&objects.get('estante-alto').node.visible,'Guardado incompleto')
  exigir(maceta.parent?.id==='estante-bajo','Se perdió la maceta al cargar')
  window.mirarPrueba=ver
  return {sectores:Object.keys(centros).length,caras:building.leaves.length*2,marcos:5,repisas:2}
 })
 console.log(informe)
 await p.waitForFunction(()=>document.querySelector('#germinando').hidden)
 for(const [id,z,y,aceptar] of [['toldo',1.94,2.23,true],['faros',3.68,2.09,true],['faros',5.92,2.09,false]]){
  const foco=await p.evaluate(([id,z,y])=>{
   window.mirarPrueba(-2.15,z,id==='faros'?-.59:-.8,y,z)
   const f=lab.mundo.selector.foco();lab.mundo.tecla('KeyE',{repeat:false});return f?.id
  },[id,z,y])
  assert.equal(foco,id)
  await p.waitForSelector('#acabados:not([inert])',{state:'visible'})
  const inicial=await p.locator('#acabados strong').textContent()
  await p.keyboard.press('ArrowRight')
  assert.notEqual(await p.locator('#acabados strong').textContent(),inicial,id)
  await p.keyboard.press(aceptar?'Enter':'Escape')
  await p.waitForFunction(()=>!lab.mundo.enModal)
  assert.equal(await p.evaluate(k=>lab.juego.leer().mundo.obras.fachada[k],id),1,id)
 }
 // El vidrio comparte el selector con los faros, pero respeta el cartel y los útiles.
 async function vidrio(z){
  assert.equal(await p.evaluate(z=>{
   window.mirarPrueba(-2.15,z,0,1.13,z)
   const f=lab.mundo.selector.foco();lab.mundo.tecla('KeyE',{repeat:false});return f?.id
  },z),'vidrio')
  await p.waitForSelector('#acabados:not([inert])',{state:'visible',timeout:5000})
 }
 await vidrio(1.94)
 await p.click('#niveles button:nth-child(2)')
 await p.keyboard.press('Enter')
 assert.ok(await p.isDisabled('#acabados [data-ok]'))
 await p.click('#niveles button:last-child')
 const lienzo=p.locator('#simetria canvas')
 const r=await lienzo.boundingBox()
 await p.mouse.move(r.x+10,r.y+10)
 await p.mouse.down()
 await p.mouse.move(r.x+r.width*.25,r.y+r.height*.35,{steps:12})
 await p.mouse.up()
 assert.ok(await lienzo.evaluate(c=>{
  const b=c.getContext('2d')
  return [0,600].every(x=>[0,300].every(y=>b.getImageData(x,y,600,300).data.some(a=>a)))
 }))
 await p.keyboard.press('Enter')
 await p.waitForFunction(()=>!lab.mundo.enModal)
 const guardado=()=>p.evaluate(()=>lab.juego.leer().mundo.obras.fachada)
 const inicial=await guardado()
 assert.equal(inicial.vidrio,50)
 assert.equal(inicial.trazos.length,1)
 await vidrio(7.66)
 await p.click('#simetria footer button:nth-child(3)')
 assert.ok(await p.isDisabled('#acabados [data-ok]'))
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!lab.mundo.enModal)
 assert.deepEqual(await guardado(),inicial)
 const previas=await p.evaluate(()=>{
  const {mundo:m,ctrl,juego:j}=lab
  m.salir()
  j.cerrar();j.accion('nueva',{espacio:2,nombre:'El Laurel',fuente:'romance',fisica:true})
  j.accion('restaurar',{fisica:true});ctrl.seleccionar(j.leer().id);m.iniciar(null)
  return m.obras.faltas()
 })
 assert.deepEqual(previas,[])
 assert.deepEqual(errores,[])
 console.log('Cambios confirmados y cancelados correctamente')
}finally{await b.close()}
