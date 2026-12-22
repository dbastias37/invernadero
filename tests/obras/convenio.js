// Se prepara una venta en el motor y se prueba la instalación con la mira real.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:600,height:360},offline:true})
 page.setDefaultTimeout(90000)
 page.on('pageerror',e=>console.error(e))
 await page.goto(pathToFileURL(process.env.HTML||'dist/test.html').href)
 await page.waitForFunction(()=>window.lab)
 const casos=await page.evaluate(()=>{
  const {juego:j,ctrl,mundo,menu,vivero}=lab
  lab.paused=true;menu.ocultar()
  const {ctx,obras}=mundo
  return ['raices','drenaje'].map((tipo,i)=>{
   const lugar='vivero-4'
   const orden=(tipo,datos={})=>{
    const r=j.accion('vivero',{orden:{tipo,lugar,id:1,...datos},lugares:[lugar]})
    if(!r.ok)throw Error(r.mensaje)
   }
   j.accion('nueva',{espacio:i+1,nombre:'Casa verde',fuente:'jardin',fisica:true})
   j.accion('restaurar',{fisica:true})
   orden('regalo');orden('plantar',{clave:'F001'})
   const p=()=>j.leer().vivero.plantas[lugar]
   for(let k=0;k<25&&p().edad<5;k++){
    if(p().agua<57)orden('regar')
    orden('tiempo',{segundos:60})
   }
   if(p().agua<57)orden('regar')
   if(p().plaga)orden('revisar')
   vivero.seleccionar(j.leer());mundo.iniciar(null)
   const mirar=(x,h,z=72.598)=>{
    Object.assign(ctrl.player,{x,z:z-1.65})
    ctx.mirar(x,h,z);mundo.paso(.033)
    return obras.foco()
   }
   const x=tipo==='raices'?7.076:6.628
   if(mirar(x,1.91)?.id===tipo)throw Error('La oferta se adelantó a la venta.')
   orden('vender')
   const antes=j.leer().vivero.sustrato
   const cartel=mirar(x,1.91)
   if(cartel?.id!==tipo)throw Error('No aparece el convenio de '+tipo)
   cartel.usar()
   const colgar=x=>{
    const f=mirar(x,0,6.96)
    for(let i=0;i<3;i++)f.gesto({inicio:i===0,dx:0,dy:24,dt:.033})
    f.soltar()
   }
   colgar(2.25)
   const diferencia=j.leer().vivero.sustrato-antes
   mundo.salir();mundo.iniciar(null)
   mirar(2.25,1.04,6.96).usar();colgar(3.1)
   const extra=j.leer().vivero.sustrato-antes-diferencia
   const segunda=ctx.viveroAccion({tipo:'muestra'}).ok
   const ubicacion=ctx.datos.obras.decoracion[0]
   mundo.salir();j.cerrar()
   return {tipo,diferencia,extra,segunda,ubicacion}
  })
 })
 for(const c of casos){
  assert.equal(c.diferencia,10000)
  assert.equal(c.extra,0)
  assert.equal(c.segunda,false)
  assert.equal(c.tipo,c.ubicacion.tipo)
  assert.ok(Math.abs(c.ubicacion.x-3.1)<.02)
 }
 console.log('Raíces y Drenaje · Las dos láminas admiten traslado y otorgan una sola muestra por campaña.')
}finally{await b.close()}
