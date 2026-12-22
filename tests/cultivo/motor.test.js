import {test} from 'node:test'
import assert from 'node:assert/strict'
import casos from '../../prompts/casos.json' with {type:'json'}
import {inicio,reducirCultivo,recipiente,especies,clave,pares,hora,fichaVisual} from '../../src/cultivo/index.js'
import {iluminar} from '../../src/cultivo/luz.js'
import {velocidad} from '../../src/cultivo/tiempo.js'
import {sortear} from '../../src/cultivo/especies.js'
import {clocks} from '../../src/time.js'
const {sede}=casos
const casi=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b)
const u=(soporte,columna=0,fila=0)=>({sede,soporte,columna,fila})
const fecha=Date.UTC(2026,11,19,14)
function mundo(){
  const estado={version:1,revision:0,sede,semilla:casos.semilla,logistica:{lotes:{}},cultivo:inicio(fecha)}
  const cmd=(tipo,payload={},ok=true)=>{
    const previo=JSON.stringify(estado)
    const r=reducirCultivo(estado,{version:1,tipo,payload,sede,revision:estado.revision,actor:'local',opId:'op'+estado.revision})
    assert.equal(JSON.stringify(estado),previo,'puro')
    assert.equal(r.ok,ok,tipo+' '+r.codigo)
    if(r.ok)Object.assign(estado,{cultivo:r.cultivo,reloj:r.reloj,revision:estado.revision+1})
    else assert.deepEqual([r.traslados,r.consumos,r.eventos],[[],[],[]])
    return r
  }
  const medio=(tipo,id,f,extra={},destino=u(tipo+id))=>{
    estado.cultivo.medios[clave(destino)]=recipiente(destino,tipo,f,{especie:f.id,...extra})
    return destino
  }
  function siembra(i=0,id='a',extra={}){
    const f=especies[casos.especies[i].id]
    estado.logistica.lotes[id]={especie:f.id,vigor:1,viabilidad:1}
    const destino=medio('alveolo',id,f,extra)
    cmd('sembrar',{id,lote:id,destino})
    return f
  }
  const paso=segundos=>cmd('avanzar',{segundos})
  const p=(id='a')=>estado.cultivo.plantas[id]
  const traslado=(tipo,id='a',destino=u(tipo+id))=>{
    const f=especies[p(id).especie]
    medio(tipo,id,f,{volumen:tipo==='cajon'?39950:700},destino)
    return cmd('trasplantar',{id,destino})
  }
  return {estado,cmd,medio,siembra,paso,p,traslado}
}
for(const [i,e] of casos.especies.entries())for(const vivo of [true,false]){
  test(e.id+(vivo?' · venta viva':' · producción'),()=>{
    const {estado,cmd,siembra,paso,p,traslado}=mundo()
    const f=siembra(i),semilla=p().semillaVisual
    paso(f.alCajon+211)
    assert.equal(p().espera,'lista_para_cajon');casi(p().esperaSeg,211)
    casi(p().desarrolloSeg,f.alCajon)
    traslado('cajon');paso(e.fasesSeg[3]+120)
    assert.equal(p().espera,'lista_para_enmacetar')
    casi(p().desarrolloSeg,f.elegir)
    if(vivo){
      traslado('maceta');paso(e.fasesSeg[4])
      assert.equal(p().espera,'apta_venta')
      casi(p().desarrolloSeg,[6,9,12,15,18,22][i]*60)
    }else{
      cmd('trasplantar',{id:'a',accion:'producir',insumo:'saco',collar:'aro'})
      paso(f.esperas.cosechar-f.elegir)
      assert.equal(p().espera,'lista_cosecha')
      casi(p().desarrolloSeg,[9,15,24,24,30,30][i]*60)
      cmd('cosechar',{id:'a'});cmd('cosechar',{id:'a'},false)
      assert.equal(Object.keys(estado.cultivo.cosechas).length,1)
    }
    assert.equal(p().semillaVisual,semilla)
    assert.deepEqual(fichaVisual(p()),fichaVisual(JSON.parse(JSON.stringify(p()))))
  })
}
test('caso de contrato, serie 30/60 FPS y barrido T/Y no alteran el mundo',()=>{
  const corrida=(fps,barrido)=>{
    const {estado,cmd,medio,p}=mundo(), reloj=clocks(),ej=casos.ejemplos[2].payload
    const f=Object.values(especies)[0]
    estado.logistica.lotes[ej.lote]={especie:f.id,viabilidad:1,vigor:1}
    medio('alveolo',ej.id,f,{},ej.destino)
    cmd('sembrar',ej)
    if(barrido){reloj.key('KeyT');reloj.key('KeyY')}
    let ultimo=0
    for(let n=1;n<=360*fps;n++){
      reloj.step(1/fps)
      const t=Math.floor(n/fps)
      if(t>ultimo){cmd('avanzar',{segundos:t-ultimo,ahoraUTC:fecha+t*1000});ultimo=t}
    }
    assert.equal(p(ej.id).fase,casos.esperado.esperaTras360Seg)
    casi(p(ej.id).desarrolloSeg,casos.esperado.desarrolloSeg)
    return estado
  }
  const base=corrida(30,false)
  for(const par of [[30,true],[60,true],[60,false]])assert.deepEqual(corrida(...par),base)
})
test('agua 0,8 y luz 0,6 durante 600 s',()=>{
  casi(600*velocidad({salud:100,vigor:1,ajusteTrasplante:1},{agua:.8,luz:.6,aire:1,temperatura:1,nutricion:1}),360)
  const {siembra,paso,p}=mundo()
  const f=siembra(5,'a',{sol:6.48})
  paso(150);paso(600);casi(p().desarrolloSeg-150,360)
  assert.equal(p().limitante,'luz')
})
test('6 min y 72 h, reloj atrás, huso y copia restaurada',()=>{
  const {estado,siembra,cmd,p}=mundo()
  siembra();siembra(4,'b')
  const volver=ahoraUTC=>cmd('reanudar',{ahoraUTC})
  volver(fecha+360000)
  casi(p().esperaSeg,210);casi(p('b').enFase,90)
  const copia=JSON.parse(JSON.stringify(estado)),t=fecha+72*3600000
  const antes=process.env.TZ
  process.env.TZ='Pacific/Auckland';volver(t)
  const final=structuredClone(estado.cultivo)
  assert.equal(final.seg,29160);assert.equal(p('b').espera,'lista_para_cajon')
  Object.assign(estado,copia);process.env.TZ='America/Santiago';volver(t)
  if(antes)process.env.TZ=antes;else delete process.env.TZ
  assert.deepEqual(estado.cultivo,final)
  volver(t);volver(fecha)
  assert.equal(estado.cultivo.ultimoUTC,t)
  assert.deepEqual(estado.cultivo.plantas,final.plantas)
})
test('cierre durante traslado, destino inválido, devolución y balance',()=>{
  const {estado,siembra,paso,cmd,p,medio}=mundo()
  const f=siembra();paso(150)
  const agua=p().humedad01
  cmd('trasplantar',{id:'a',accion:'extraer'})
  estado.cultivo=JSON.parse(JSON.stringify(estado.cultivo))
  cmd('reanudar',{ahoraUTC:fecha+720000})
  assert.equal(p().enMano.bola.volumen,50)
  const destino=medio('cajon','a',f,{agua:0,volumen:39950})
  cmd('trasplantar',{id:'a',destino},false)
  cmd('trasplantar',{id:'a',accion:'cancelar'})
  casi(p().humedad01,agua)
  assert.equal(p().ubicacion.soporte,'alveoloa')
})
test('400 mL repartidos 3 a 1, lixiviación y plato independiente',()=>{
  const {estado,medio,cmd}=mundo(),f=Object.values(especies)[0]
  const a=medio('cajon','a',f,{agua:0}),b=medio('maceta','b',f,{agua:0})
  cmd('regar',{accion:'llenar',ml:4000})
  cmd('regar',{ml:400,destinos:[{destino:a,peso:3},{destino:b,peso:1}]})
  const c=estado.cultivo
  assert.equal(c.depositos.regadera.agua,3600);assert.equal(c.medios[clave(a)].agua,300)
  assert.equal(c.medios[clave(b)].agua,100)
  cmd('regar',{ml:300,destino:b})
  assert.equal(estado.cultivo.medios[clave(b)].plato,60)
  assert.equal(estado.cultivo.balance.drenado,40)
  assert.ok(estado.cultivo.medios[clave(b)].N<58)
})
test('potencia repartida, horarios y pares impares',()=>{
  assert.equal(pares(3,3).length,5);assert.equal(pares(4,4).length,8)
  const l={equipo:'panel',nivel:'alta',celdas:['a','b'],inicio:8,fin:16}
  const {kWh,porCelda}=iluminar({l},8,960)
  casi(porCelda.a,300);casi(porCelda.b*.0288,8.64);casi(kWh,1.44);casi(kWh*220,316.8)
  for(const [nivel,valor] of [['baja',3.024],['normal',5.616]])
    casi(iluminar({l:{...l,nivel}},12,960).porCelda.a*.0288,valor)
  casi(iluminar({l},16,960).kWh,0)
  assert.equal(hora(2880),8)
})
test('4 × 4, dos intervalos, sin diagonal duplicada ni reacción en cadena',()=>{
  const {estado,siembra,traslado,paso,p,cmd}=mundo()
  for(let i=0;i<16;i++)siembra(0,'s'+i)
  paso(150)
  for(let i=0;i<16;i++)traslado('cajon','s'+i,u('cajon',i%4,Math.floor(i/4)))
  p('s5').problemas={pulgon:{severidad:60,latenteHasta:0},nitrogeno_bajo:{severidad:80}}
  paso(600)
  casi(p('s4').exposicion.pulgon,12);casi(p('s0').exposicion.pulgon,4.2)
  assert.equal(p('s4').exposicion.nitrogeno_bajo,undefined)
  paso(900)
  assert.ok(p('s6').cuarentena);assert.equal(p('s7').exposicion.pulgon,0)
  cmd('tratar',{id:'s5',accion:'aislar'})
  const previo=structuredClone(p('s0').exposicion)
  cmd('reanudar',{ahoraUTC:fecha+86400000})
  assert.deepEqual(p('s0').exposicion,previo)
  assert.equal(estado.cultivo.activo,1650)
})
test('lotes, genética, protección y estabilidad',()=>{
  for(const linea of ['temporada','seleccion']){
    let nacen=0,rasgos=0
    for(let i=0;i<10000;i++){
      const a=sortear({linea},i,false)
      assert.deepEqual(a,sortear({linea},i,false))
      nacen+=a.viable;rasgos+=a.rasgo==='irregular'
      assert.ok(linea==='temporada'?a.vigor>=.88&&a.vigor<=1.08:a.vigor>=1&&a.vigor<=1.12)
    }
    casi(nacen/10000,linea==='temporada'?.88:.97,.02)
    casi(rasgos/nacen,linea==='temporada'?.08:.02,.02)
  }
})

test('luz integrada, horario y DLI móvil sin perder la exposición inicial',()=>{
  const {estado,siembra,cmd,p,paso}=mundo()
  siembra(0,'a',{sol:10})
  const id=clave(p().ubicacion)
  cmd('iluminar',{id:'panel',equipo:'panel',nivel:'alta',inicio:8,fin:16,celdas:[id]})
  paso(960)
  casi(p().dli,18.64);casi(estado.cultivo.kWh,1.44)
  paso(60);casi(p().dli,18.64)
  estado.cultivo.medios[id].sol=0
  cmd('iluminar',{id:'panel',equipo:'panel',nivel:'apagada',inicio:8,fin:16,celdas:[id]})
  paso(2880)
  casi(p().dli,0);casi(p().oscuridadH,24)
})
test('una sede inactiva y suelo seco conservan daño, agua y exposición',()=>{
  const {estado,siembra,cmd,p}=mundo()
  siembra(2)
  const m=estado.cultivo.medios[clave(p().ubicacion)]
  m.agua=1;m.presionExterior={pulgon:70}
  p().salud=73
  cmd('avanzar',{segundos:1800,inactiva:true})
  casi(p().salud,73);casi(estado.cultivo.medios[clave(p().ubicacion)].agua,1)
  assert.deepEqual(p().problemas,{})
  casi(estado.cultivo.activo,0)
})
test('alvéolo, disco, siembra inválida y sin consumo parcial',()=>{
  const {estado,cmd}=mundo(),f=especies.echeveria_elegans,destino=u('bandeja-01')
  estado.logistica.lotes.lote={especie:f.id}
  const r=cmd('preparar',{tipo:'alveolo',especie:f.id,destino,disco:true,insumo:'disco'})
  assert.deepEqual(r.consumos,[{id:'disco',cantidad:1,unidad:'u'}])
  const x={destino,lote:'lote',id:'a'}
  cmd('sembrar',x,false)
  cmd('regar',{accion:'llenar',ml:9});cmd('regar',{ml:9,destino})
  const error=cmd('sembrar',{...x,profundidadMm:3},false)
  assert.equal(error.codigo,'PROFUNDIDAD')
  assert.equal(cmd('sembrar',x).consumos[0].cantidad,1)
})
test('aislamiento, tratamiento específico y dos revisiones limpias',()=>{
  const {estado,siembra,cmd,p,paso}=mundo()
  siembra(1);paso(150)
  estado.cultivo.medios[clave(p().ubicacion)].presionExterior={acaros:40}
  paso(150)
  assert.equal(p().venta,'retirada');assert.ok(p().cuarentena)
  assert.equal(p().sintomas[0].organo,'envés')
  cmd('tratar',{id:'a',accion:'aislar'})
  cmd('tratar',{id:'a',tipo:'acaros',accion:'revisar'})
  cmd('tratar',{id:'a',tipo:'acaros',accion:'ventilar'},false)
  cmd('tratar',{id:'a',tipo:'acaros',accion:'limpiar'})
  paso(300);assert.ok(p().problemas.acaros)
  paso(300);assert.equal(p().problemas.acaros,undefined)
  assert.equal(p().cicatrices[0].tipo,'acaros')
  cmd('tratar',{id:'a',accion:'reintegrar'});assert.equal(p().cuarentena,false)
})
test('la instantánea anterior decide la transmisión de oídio y las carencias no se contagian',()=>{
  const {estado,siembra,traslado,p,paso}=mundo()
  siembra(0,'a');siembra(1,'b');siembra(0,'c')
  paso(211)
  for(const [i,id] of ['a','b','c'].entries())traslado('cajon',id,u('cajon',i%2,i>>1))
  const m=estado.cultivo.medios[clave(p().ubicacion)]
  m.N=0;m.ph=8.9
  p().problemas.oidio={severidad:60,latenteHasta:0}
  paso(90)
  assert.equal(p('b').exposicion.oidio,0)
  assert.ok(p('c').exposicion.oidio>0)
  assert.ok(p().problemas.nitrogeno_bajo&&p().problemas.hierro_inaccesible)
  assert.ok(!p('c').problemas.nitrogeno_bajo)
})
test('anoxia gradual, advertencia y conservación de cada mL',()=>{
  const {estado,siembra,p,paso,cmd}=mundo()
  siembra()
  const destino=p().ubicacion
  const m=estado.cultivo.medios[clave(destino)],agua=m.agua
  m.topePlato=10
  cmd('regar',{accion:'llenar',ml:4000});cmd('regar',{destino,ml:200})
  assert.equal(p().problemas.hipoxia,undefined)
  paso(300);assert.ok(p().problemas.hipoxia)
  const c=estado.cultivo,b=c.balance,fin=c.medios[clave(destino)]
  casi(agua+4000,c.depositos.regadera.agua+b.drenado+b.evaporado+b.consumido+fin.agua+fin.plato)
})
test('rechaza material sin espacio y evita abono como cura para pulgón',()=>{
  const {siembra,p,cmd}=mundo()
  siembra()
  p().problemas.pulgon={severidad:35,confirmado:true}
  cmd('tratar',{id:'a',tipo:'pulgon',accion:'nutrir'},false)
  cmd('regar',{accion:'llenar',ml:4001},false)
})
