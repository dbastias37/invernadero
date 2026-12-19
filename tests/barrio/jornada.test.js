import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogo, porId} from '../../src/barrio/catalogo.js'
import {
  iniciar, continuar, etapas, etapa, disponibles, balance, requisitos, clp,
  compatible, pedirAyuda, anotar, despedir, ofrecer, etiquetar, siguienteDia,
  precio, cambiarPrecio, comprar, cuidar, tarea, piso, listos, costoRecuperar, recuperar, ayuda,
} from '../../src/barrio/jornada.js'

const guardar = s => JSON.parse(JSON.stringify(s))
const caja = s => guardar([s.saldo,s.ingresos,s.ventas,s.unidades,s.stock,s.xp,s.memoria,s.registro])
const [lechuga,tagete,,,roseta,lavanda] = catalogo
const siguiente = s => assert.equal(continuar(s),true)
const pasar = s => {assert.equal(despedir(s),true); siguiente(s)}
function cultivar(s,p,n) {
  const saldo = s.saldo
  const uid = comprar(s,p.id,n)
  assert.ok(uid,'No se pudo comprar '+p.nombre+' en la jornada '+s.dia)
  assert.equal(s.saldo,saldo-p.costo*n)
  for(let i=0;i<p.dificultad;i++) {
    const t = tarea(s.cultivos.find(l=>l.uid===uid))
    const r = cuidar(s,uid,t.respuesta??t.objetivo)
    assert.equal(r.acierto,true)
    assert.equal(r.listo,i===p.dificultad-1)
  }
  assert.equal(cuidar(s,uid,p.riego),false) // el último clic no duplica el lote
  return n*p.costo
}

test('cada umbral abre una selección y conserva las anteriores sin adelantar compras ni precios',()=>{
  const s = iniciar(20)
  assert.equal(disponibles(s).length,6)
  assert.equal(s.stock.length,6)
  for (const e of etapas.slice(1)) {
    s.xp=e.xp-1
    const anterior=etapa(s), antes=guardar(s)
    assert.equal(anterior.nivel,e.nivel-1)
    assert.ok(anterior.visitas<e.visitas && anterior.cantidad<=e.cantidad && anterior.criterios<=e.criterios)
    const nuevas=catalogo.filter(p=>p.nivel===e.nivel)
    for(const p of nuevas) {
      assert.equal(comprar(s,p.id,1),false)
      assert.equal(cambiarPrecio(s,p.id,1500),false)
      assert.equal(ofrecer(s,p.id),false)
    }
    assert.deepEqual(s,antes)
    s.xp++
    assert.equal(etapa(s),e)
    assert.equal(disponibles(s).length,disponibles(antes).length+nuevas.length)
    assert.ok(nuevas.every(p=>disponibles(s).includes(p)))
  }
  assert.equal(disponibles(s).length,catalogo.length)
})

test('la primera venta verifica especie y tope exacto, permite una etiqueta y sobrevive al doble clic',()=>{
  const s=iniciar(30), q=s.actual
  assert.equal(q.id,tagete.id)
  assert.equal(continuar(s),false)
  const antes=caja(s)
  assert.equal(ofrecer(s,lechuga.id),false)
  assert.equal(s.respuesta.tipo,'equivocada')
  assert.ok(s.respuesta.mensaje.includes(tagete.nombre))
  assert.ok(cambiarPrecio(s,tagete.id,q.tope+1))
  assert.equal(ofrecer(s,tagete.id),false)
  assert.equal(s.respuesta.tipo,'precio')
  assert.ok(s.respuesta.mensaje.includes(clp(q.tope)))
  assert.deepEqual(caja(s),antes)
  assert.ok(cambiarPrecio(s,tagete.id,q.tope))
  assert.equal(precio(s,tagete),q.tope)
  assert.ok(ofrecer(s,tagete.id))
  assert.equal(s.saldo,antes[0]+q.tope)
  assert.equal(listos(s,tagete.id),0)
  assert.equal(s.memoria[q.npc],tagete.id)
  const cobrada=guardar(s)
  assert.equal(ofrecer(s,tagete.id),false)
  assert.equal(despedir(s),false)
  assert.equal(anotar(s),false)
  assert.deepEqual(s,cobrada)
  assert.ok(etiquetar(s))
  assert.equal(etiquetar(s),false)
  assert.deepEqual(caja(s),caja(cobrada))
  siguiente(s)
  assert.equal(continuar(s),false)
})

test('la consulta de poco riego rechaza un rasgo incorrecto y acepta las dos alternativas iniciales',()=>{
  const s=iniciar(12)
  pasar(s)
  assert.equal(s.actual.id,null)
  assert.deepEqual(s.actual.rasgos,['poco'])
  const antes=caja(s)
  assert.equal(ofrecer(s,tagete.id),false)
  assert.equal(s.respuesta.tipo,'rasgos')
  assert.ok(s.respuesta.explicacion.includes(requisitos(s.actual)))
  assert.deepEqual(caja(s),antes)
  for(const p of [lavanda,roseta]){
    const copia=guardar(s)
    assert.ok(ofrecer(copia,p.id))
    assert.deepEqual(balance(copia),{especies:[[tagete.id,1]],rasgos:[['poco',1]],ventas:[[p.id,1]]})
  }
})

test('la ayuda reconoce una variedad rebajada dentro del presupuesto actual',()=>{
  const s=iniciar(18)
  pasar(s)
  s.stock=s.stock.filter(l=>l.id===lavanda.id)
  s.actual.tope=lavanda.precio-100
  assert.ok(cambiarPrecio(s,lavanda.id,s.actual.tope))
  pedirAyuda(s)
  assert.ok(s.respuesta.mensaje.includes(clp(s.actual.tope)),s.respuesta.mensaje)
  assert.ok(ofrecer(s,lavanda.id))
})

test('un lote se cobra entero, al precio por maceta y sin consumir existencias insuficientes',()=>{
  const s=iniciar(7)
  s.xp=etapas[1].xp
  pasar(s); pasar(s) // la tercera visita siempre encarga un lote desde el nivel 2
  const q=s.actual
  assert.equal(q.n,2)
  const p=disponibles(s).find(x=>compatible(x,q)&&x.precio*q.n<=q.tope)
  s.stock=[]
  assert.equal(ofrecer(s,p.id),false)
  assert.equal(s.respuesta.tipo,'agotada')
  cultivar(s,p,1)
  const una=caja(s)
  assert.equal(ofrecer(s,p.id),false)
  assert.equal(s.respuesta.tipo,'cantidad')
  assert.deepEqual(caja(s),una)
  cultivar(s,p,1)
  const maximo=Math.floor(q.tope/q.n)
  cambiarPrecio(s,p.id,maximo+1)
  assert.equal(ofrecer(s,p.id),false)
  assert.equal(s.respuesta.tipo,'precio')
  assert.equal(listos(s,p.id),2)
  cambiarPrecio(s,p.id,maximo)
  assert.ok(ofrecer(s,p.id))
  assert.equal(s.ingresos,maximo*q.n)
  assert.equal(s.unidades,q.n)
  assert.equal(listos(s,p.id),0)
  assert.deepEqual(balance(s).ventas,[[p.id,q.n]])
  const demanda=balance(s)
  if(q.id)assert.equal(new Map(demanda.especies).get(q.id),q.n+Number(q.id===tagete.id))
  else for(const k of q.rasgos)assert.equal(new Map(demanda.rasgos).get(k),q.n+Number(k==='poco'))
})

test('lotes con salud mixta conservan todos sus ejemplares hasta que la cantidad sana alcanza',()=>{
  const s=iniciar(15)
  s.actual={...s.actual,n:3,salud:85,tope:tagete.precio*3}
  s.stock=[
    {uid:1,id:tagete.id,n:1,salud:70},
    {uid:2,id:tagete.id,n:1,salud:85},
    {uid:3,id:tagete.id,n:1,salud:100},
  ]
  const antes=caja(s)
  assert.equal(ofrecer(s,tagete.id),false)
  assert.equal(s.respuesta.tipo,'salud')
  assert.deepEqual(caja(s),antes)
  cultivar(s,tagete,1)
  assert.ok(ofrecer(s,tagete.id))
  assert.deepEqual(s.stock,[{uid:1,id:tagete.id,n:1,salud:70}])
})

test('un retiro reprogramado conserva el pedido original sin duplicar la demanda ni el pago',()=>{
  const s=iniciar(123), q=guardar(s.actual)
  for(let dia=1;dia<=3;dia++){
    assert.equal(s.dia,dia)
    assert.equal(s.actual.npc,q.npc)
    assert.ok(s.actual.inicio.includes(q.inicio))
    assert.equal(balance(s).especies.filter(([id])=>id===q.id).length,1)
    assert.ok(anotar(s))
    assert.equal(anotar(s),false)
    assert.equal(s.encargos.length,1)
    assert.equal(s.ventas,0)
    siguiente(s)
    while(s.dia===dia){
      assert.notEqual(s.actual.npc,q.npc)
      pasar(s)
    }
    assert.equal(s.cupo,etapa(s).visitas+1)
    assert.equal(s.actual.retiro,true)
    assert.equal(s.registro.length,3*dia)
    assert.equal(s.actual.id,q.id)
    assert.equal(s.actual.tope,q.tope)
    assert.equal(s.actual.n,q.n)
    assert.equal(s.actual.resumen,q.inicio)
  }
  const demanda=balance(s)
  assert.ok(ofrecer(s,q.id))
  const guardado=guardar(s)
  assert.equal(ofrecer(guardado,q.id),false)
  assert.deepEqual(balance(guardado),{...demanda,ventas:[[q.id,q.n]]})
  assert.deepEqual(guardado,s)
})

test('las tres citas preceden a las visitas nuevas, sin duplicar vecinos en la apertura',()=>{
  const s=iniciar(1234)
  const pendientes=[]
  for(let i=0;i<3;i++){
    pendientes.push(s.actual.npc)
    assert.ok(anotar(s))
    siguiente(s)
  }
  assert.equal(s.citas,3)
  assert.equal(s.cupo,6)
  const vecinos=[]
  while(s.dia===2){
    vecinos.push(s.actual.npc)
    if(s.actual.retiro) assert.ok(anotar(s))
    else {assert.equal(anotar(s),false); assert.ok(despedir(s))}
    siguiente(s)
  }
  assert.deepEqual(vecinos.slice(0,3),pendientes)
  assert.equal(new Set(vecinos).size,6)
  assert.equal(s.citas,3)
})

test('el historial conserva siete jornadas y separa observaciones de previsiones y ventas',()=>{
  const s=iniciar(444),esperado=[]
  for(let i=0;i<30;i++){
    const q=s.actual
    esperado.push({dia:s.dia,id:q.id,rasgos:q.rasgos,n:q.n})
    const antes=guardar(balance(s))
    pedirAyuda(s)
    assert.deepEqual(balance(s),antes)
    pasar(s)
    assert.equal(s.xp,0)
  }
  assert.equal(s.dia,11)
  esperado.push({dia:s.dia,id:s.actual.id,rasgos:s.actual.rasgos,n:s.actual.n})
  assert.deepEqual(s.registro,esperado.filter(a=>a.dia>=5))
  assert.deepEqual(balance(s).ventas,[])
  assert.equal(s.registro.length,19)
})

test('todos los cultivos se completan con la ficha correcta, también tras guardar a mitad de un cuidado',()=>{
  const s=iniciar(100)
  s.xp=etapas.at(-1).xp
  s.saldo=10000000
  s.stock=[]
  for(const p of catalogo){
    const uid=comprar(s,p.id,2)
    assert.ok(uid)
    for(let i=0;i<p.dificultad;i++){
      const l=s.cultivos.find(l=>l.uid===uid)
      const t=tarea(l)
      assert.equal(listos(s,p.id),0)
      assert.equal(t.tipo,['riego','luz','humedad','humedad','humedad'][i])
      if(i<2)assert.equal(t.respuesta,i?p.luz:p.riego)
      else assert.equal(t.margen,[0,0,0,12,7,3][p.dificultad])
      const valor=t.respuesta??(t.objetivo+t.margen)
      const continuarEnOtraSesion=guardar(s)
      assert.equal(cuidar(s,uid,valor).acierto,true)
      cuidar(continuarEnOtraSesion,uid,valor)
      assert.deepEqual(s,continuarEnOtraSesion)
    }
    assert.equal(listos(s,p.id,100),2)
  }
  assert.equal(s.cultivos.length,0)
  assert.equal(s.stock.length,catalogo.length)
})

test('un error en una planta delicada impide venderla hasta recuperar el lote una sola vez',()=>{
  const s=iniciar(3), p=catalogo.find(p=>p.dificultad===5)
  s.xp=etapas.at(-1).xp
  s.actual={...s.actual,id:p.id,tope:p.precio}
  const uid=comprar(s,p.id,1)
  for(let i=0;i<p.dificultad;i++){
    const l=s.cultivos.find(l=>l.uid===uid)
    const t=tarea(l)
    assert.equal(cuidar(s,uid,i===2?t.objetivo+t.margen+1:t.respuesta??t.objetivo).acierto,i!==2)
  }
  assert.equal(piso(s.actual,p),95)
  const enferma=s.stock.find(l=>l.id===p.id)
  assert.equal(enferma.salud,50)
  const antes=caja(s)
  assert.equal(ofrecer(s,p.id),false)
  assert.equal(s.respuesta.tipo,'salud')
  assert.deepEqual(caja(s),antes)
  const costo=costoRecuperar(enferma)
  s.saldo=costo-1
  assert.equal(recuperar(s,enferma.uid),false)
  s.saldo=costo
  assert.ok(recuperar(s,enferma.uid))
  assert.equal(s.saldo,0)
  assert.equal(recuperar(s,enferma.uid),false)
  assert.equal(listos(s,p.id,100),1)
  assert.ok(ofrecer(s,p.id))
})

test('el auxilio de emergencia permite volver a vender tras quedarse sin dinero ni plantas',()=>{
  const s=iniciar(5)
  s.stock=[]
  s.saldo=0
  assert.equal(comprar(s,tagete.id,1),false)
  assert.ok(ayuda(s))
  assert.equal(ayuda(s),false)
  const costo=cultivar(s,tagete,1)
  assert.ok(ofrecer(s,tagete.id))
  assert.equal(s.saldo,10000-costo+tagete.precio)
})

test('las entradas inválidas no crean stock, alteran la caja ni consumen turnos',()=>{
  const s=iniciar(6)
  const uid=comprar(s,lavanda.id,1)
  const inicio=guardar(s)
  for(const id of [undefined,null,'','desconocida','constructor','__proto__','toString',[lavanda.id]]){
    assert.equal(comprar(s,id,1),false,String(id))
    assert.equal(cambiarPrecio(s,id,10),false,String(id))
    assert.equal(ofrecer(s,id),false,String(id))
  }
  for(const n of [0,-1,7,1.5,NaN,Infinity,'2'])assert.equal(comprar(s,tagete.id,n),false)
  for(const n of [0,-1,1e6,1.5,NaN,Infinity,'200'])assert.equal(cambiarPrecio(s,tagete.id,n),false)
  for(const valor of [undefined,null,'sol','0',0,NaN])assert.equal(cuidar(s,uid,valor),false)
  assert.deepEqual(s,inicio)
})

test('16 partidas completas de 80 ventas mantienen pedidos alcanzables, memoria y balance hasta el último nivel',()=>{
  const referencias=new Set()
  for(let semilla=1;semilla<=16;semilla++){
    let s=iniciar(semilla)
    const vecinos=[],memoria=new Map(),niveles=new Set()
    const inicial=s.saldo
    let compras=0,ingresos=0,unidades=0,regresos=0,mayorLote=0
    for(let i=0;i<80;i++){
      const e=etapa(s), q=s.actual, opciones=disponibles(s)
      niveles.add(e.nivel)
      if(s.numero===1){
        assert.equal(s.cupo,e.visitas)
        assert.equal(new Set(s.foco).size,5)
        assert.ok(s.foco.every(id=>opciones.includes(porId[id])))
        assert.equal(porId[s.foco[0]].nivel,e.nivel)
      }
      assert.ok(q.n>=1&&q.n<=e.cantidad)
      mayorLote=Math.max(mayorLote,q.n)
      if(q.id)assert.ok(q.inicio.includes(porId[q.id].nombre))
      else assert.equal(q.rasgos.length,e.criterios)
      assert.doesNotMatch(q.inicio,/undefined|null|[{}]/)
      assert.ok(!vecinos.slice(-12).includes(q.npc))
      vecinos.push(q.npc)
      if(memoria.has(q.npc)){
        regresos++
        assert.ok(q.recuerdo.includes(memoria.get(q.npc)))
      }else assert.equal(q.recuerdo,undefined)
      const soluciones=opciones.filter(p=>compatible(p,q)&&p.precio*q.n<=q.tope)
      assert.ok(soluciones.length,q.inicio)
      const p=soluciones.sort((a,b)=>a.precio-b.precio)[0]
      const faltan=q.n-listos(s,p.id,piso(q,p))
      if(faltan>0)compras+=cultivar(s,p,faltan)
      assert.ok(ofrecer(s,p.id))
      assert.equal(s.fin.nuevo,etapa(s).nivel>e.nivel)
      memoria.set(q.npc,p.nombre)
      referencias.add(p.id)
      ingresos+=p.precio*q.n
      unidades+=q.n
      assert.equal(s.saldo,inicial+ingresos-compras)
      assert.equal(s.ingresos,ingresos)
      assert.equal(s.ventas,i+1)
      assert.equal(s.unidades,unidades)
      const guardado=guardar(s), nuevaJornada=siguienteDia(s), dia=s.dia
      siguiente(s); siguiente(guardado)
      assert.deepEqual(guardado,s)
      assert.equal(s.dia,dia+Number(nuevaJornada))
      s=guardado
    }
    assert.equal(niveles.size,etapas.length)
    assert.equal(mayorLote,etapas.at(-1).cantidad)
    assert.ok(regresos>0)
  }
  assert.ok(referencias.size>100)
})
