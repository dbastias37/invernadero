// Doble 02A. Todo el dinero, la recepción y el guardado de la demo viven aquí.
import casos from '../../prompts/casos.json' with {type:'json'}
import {especies,clave,recipiente,inicio,reducirCultivo} from '../../src/cultivo/index.js'
import {entrar,refrescar} from '../../src/cultivo/tiempo.js'
import {detectar} from '../../src/cultivo/sanidad.js'

export const catalogo={}
function producto(sku,nombre,grupo,precio,medidas,uso,plazo=60,extra={}){
  catalogo[sku]={sku,nombre,grupo,precio,medidas,uso,plazo,stock:99,...extra}
}
producto('mesa','Mesón plegable','Construcción',169000,'120 × 60 × 85 cm','Cubierta negra para la bandeja y el paquete de Cata.',0)
producto('bandeja','Bandeja de 12 celdas','Cultivo',2490,'36 × 27 cm · 3 × 4','Un alvéolo de 50 mL por semilla.',0)
producto('fino','Mezcla de almácigo','Cultivo',9990,'Saco de 10 L','Para las seis especies. Humedece antes de sembrar.',0,{contenido:10000,unidad:'mL'})
producto('disco','Discos de siembra','Cultivo',3000,'12 discos · 42 mm','Hidrata en vez de agregar mezcla fina.',0,{contenido:12})
producto('kit','Cajón de huerto','Construcción',116230,'120 × 80 × 30 cm','Seis celdas con drenaje. Incluye siete sacos de mezcla base.',0)
producto('collar','Collar de aporca','Construcción',6490,'40 × 40 × 15 cm','Para producir papas con 24 L adicionales.',60)
producto('mineral','Mezcla mineral','Cultivo',16990,'Saco de 40 L','Insertos de lavanda y echeveria.',60,{contenido:40000,unidad:'mL'})
producto('base','Mezcla base','Cultivo',9990,'Saco de 40 L','Para rellenar o reponer el cajón.',60,{contenido:40000,unidad:'mL'})
producto('abono','Reserva nutritiva','Cultivo',6290,'20 fichas de juego','Aporte selectivo a una celda con carencia.',60,{contenido:20})
for(const f of casos.especies)for(const linea of ['temporada','seleccion'])
  producto('semilla.'+f.id+'.'+linea,especies[f.id].nombre,'Cultivo',f[linea+'CLP'],'9 × 13 cm · '+f.semillasPorSobre+' semillas',
    especies[f.id].cuidado,120,{especie:f.id,linea,contenido:f.semillasPorSobre})
for(const [tipo,nombre,precio,ml,cm] of [
  ['greda','Greda chica',1000,1000,14],['greda','Greda mini',350,350,10],['basalto','Basalto',3490,1000,14],
  ['pliegue','Pliegue',4990,700,15],['surco','Surco',6990,1000,14],['cacao','Cacao',1290,1000,14],
  ['patio','Patio',5990,20000,34],['trenza','Trenza',3990,1000,17]])
  producto('macetero.'+tipo+'.'+ml+'ml',nombre,'Maceteros',precio,'Ø '+cm+' cm · '+ml/1000+' L',
    tipo==='trenza'?'Funda de fibra. Requiere recipiente interior.':'Drenaje inferior. Compatible con plantines y mezcla de su especie.',60,
    {capacidad:ml,tipo,colores:['Natural','Bosque','Arcilla']})
for(const [sku,nombre,precio,w] of [['panel','Panel regulable',109990,60],['regleta','Regleta doble',59990,72],['hps','Banco de sodio',249990,400]])
  producto(sku,nombre,'Iluminación',precio,'80 × 40 cm · '+w+' W','Un módulo para dos celdas. Conserva horas de oscuridad.',120)
producto('limpieza','Kit de limpieza','Local',23990,'Escoba y plumilla','Para el piso y ambas caras de cada vitrina.',0)
producto('pintura','Pintura y rodillo','Local',55980,'Set de recuperación','Para las paredes del salón.',0)
producto('repisa','Repisa de apoyo','Local',44990,'200 × 60 cm','Almacenamiento del invernadero.',60)
export const tareas=['Despejar la repisa','Barrer el salón','Limpiar la caja','Vidrio izquierdo por dentro','Vidrio izquierdo por fuera','Vidrio derecho por dentro','Vidrio derecho por fuera','Pintar las paredes']
function agregar(l,sku,n){
  const a=catalogo[sku]
  const v=l.inventario[sku]??={sku,id:sku,cantidad:0,unidad:a?.unidad??'u'}
  v.cantidad+=n*(a?.contenido??1)
  if(a?.especie)l.lotes[sku]={...v,especie:a.especie,linea:a.linea}
  if(sku==='kit')agregar(l,'base',7*n)
}
export function inicial(){
  const cultivo=inicio(),sede=casos.sede,f=especies.tagetes_patula
  const ubicacion={sede,soporte:'vitrina-1'}
  cultivo.medios[clave(ubicacion)]=recipiente(ubicacion,'maceta',f,{especie:f.id})
  const p=cultivo.plantas.rescate={id:'rescate',sku:'planta.'+f.id,variante:{acabado:'viva'},especie:f.id,
    lote:'antiguo',semillaVisual:658,ubicacion,desarrolloSeg:540,edadSeg:740,vigor:1,viable:true,
    ajusteTrasplante:1,salud:88,estres:10,problemas:{},exposicion:{},cicatrices:[],organos:[],historial:[],rescate:true}
  entrar(p,4,0);p.espera=p.fase='apta_venta';p.enFase=p.metaSeg;p.progreso01=1
  detectar(p,'pulgon',45,0,()=>{});refrescar(cultivo)
  return {sede,revision:0,version:1,semilla:casos.semilla,cultivo,reloj:{seg:0,hora:8},recibos:{},
    logistica:{catalogo:structuredClone(catalogo),saldo:casos.saldoInicialCLP,tareas,hechas:[],lotes:{},inventario:{},
      pedidos:{},ventas:[],cartel:'Cerrado',perfil:null,precios:Object.fromEntries(casos.especies.map(e=>[e.id,e.precioVivoCLP]))}}
}
const exigir=(ok,msg='INCOMPATIBLE')=>{if(!ok)throw Error(msg)}
function aplicar(s,cmd){
  const l=s.logistica,c=s.cultivo,x=cmd.payload,p=c.plantas[x.id]
  const ev=(tipo,datos={})=>[{tipo,version:1,opId:cmd.opId,sede:s.sede,datos}]
  switch(cmd.tipo){
    case 'perfil':l.perfil=x.perfil;break
    case 'llamada':l.llamada=true;break
    case 'comprar':{
      exigir(x.renglones?.length)
      let total=0,plazo=0
      for(const r of x.renglones){
        const a=l.catalogo[r.sku]
        exigir(a&&Number.isSafeInteger(r.cantidad)&&r.cantidad>0&&a.stock>=r.cantidad,'SIN_STOCK')
        a.stock-=r.cantidad;total+=a.precio*r.cantidad;plazo=Math.max(plazo,a.plazo)
      }
      exigir(total<=l.saldo,'SIN_SALDO')
      l.saldo-=total
      const id='pedido-'+String(Object.keys(l.pedidos).length+1).padStart(2,'0')
      l.pedidos[id]={id,total,renglones:x.renglones,llega:c.seg+plazo,estado:'en camino'}
      return ev('compra_confirmada',{pedido:id,total})
    }
    case 'recibir':case 'devolver':{
      const pedido=l.pedidos[x.pedido]
      exigir(pedido?.estado==='en camino','OCUPADO')
      if(cmd.tipo==='devolver'){
        pedido.estado='devuelto';l.saldo+=pedido.total
        for(const r of pedido.renglones)l.catalogo[r.sku].stock+=r.cantidad
      }else{
        exigir(pedido.llega<=c.seg,'EN_RUTA')
        for(const r of pedido.renglones)agregar(l,r.sku,r.cantidad)
        pedido.estado='recibido'
      }
      return ev('entrega_recibida',{pedido:x.pedido})
    }
    case 'armar':exigir(l.inventario.mesa&&!l.mesa);l.mesa=true;break
    case 'abrir_paquete':
      exigir(l.mesa&&l.llamada&&!l.regalo);l.regalo=true
      for(const e of casos.especies)agregar(l,'semilla.'+e.id+'.temporada',1)
      break
    case 'restaurar':
      exigir(tareas.includes(x.tarea)&&!l.hechas.includes(x.tarea))
      exigir(l.inventario[x.tarea.includes('Pintar')?'pintura':'limpieza'],'SIN_STOCK')
      l.hechas.push(x.tarea);break
    case 'exhibir':
      exigir(p&&!p.rescate&&p.espera==='apta_venta'&&!p.final&&!p.cuarentena&&p.salud>=70,'ETAPA')
      p.venta='exhibida';break
    case 'cartel':
      if(x.modo!=='Cerrado')exigir(l.hechas.length===tareas.length&&Object.values(c.plantas).some(p=>p.venta==='exhibida'||p.venta==='reservada'),'APERTURA')
      exigir(!l.reserva||x.modo!=='Cerrado','RETIRO')
      l.cartel=x.modo;break
    case 'reservar':
      exigir(p?.venta==='exhibida'&&!p.cuarentena&&!l.reserva)
      p.venta='reservada';l.reserva={id:x.id,cliente:x.cliente,anticipo:0};break
    case 'reprogramar':
      exigir(l.reserva);if(p&&!p.cuarentena)p.venta='exhibida'
      l.pendiente=l.reserva;delete l.reserva;break
    case 'vender':{
      exigir(l.cartel!=='Cerrado'&&!p.final&&!p.cuarentena&&p.salud>=70&&
        (p.venta==='exhibida'&&l.cartel==='Abierto'||p.venta==='reservada'&&l.reserva?.id===p.id),'ETAPA')
      const precio=l.precios[p.especie]
      p.venta='vendida';p.final=true
      const cliente=l.reserva?.id===p.id?l.reserva.cliente:x.cliente
      if(l.reserva?.id===p.id)delete l.reserva
      l.saldo+=precio;l.ventas.push({id:p.id,cliente,precio})
      return ev('venta_cobrada',{id:p.id,precio})
    }
    default:{
      if(cmd.tipo==='preparar'){
        if(x.tipo==='alveolo')exigir(l.mesa&&l.inventario.bandeja,'SIN_STOCK')
        if(x.tipo==='cajon')exigir(l.inventario.kit,'SIN_STOCK')
        if(x.tipo==='maceta'&&!c.medios[clave(x.destino)]){
          exigir(l.inventario[x.maceta]?.cantidad>0,'SIN_STOCK');l.inventario[x.maceta].cantidad--
        }
      }
      if(cmd.tipo==='iluminar'&&!c.luces[x.id]){
        exigir(l.inventario[x.equipo]?.cantidad>0,'SIN_STOCK')
        l.inventario[x.equipo].cantidad--
      }
      const r=reducirCultivo(s,cmd)
      exigir(r.ok,r.codigo)
      for(const d of r.consumos){
        const v=l.inventario[d.id]
        exigir(v?.unidad===d.unidad&&v.cantidad+1e-8>=d.cantidad,'SIN_STOCK')
        v.cantidad-=d.cantidad
        if(l.lotes[d.id])l.lotes[d.id].cantidad=v.cantidad
      }
      s.cultivo=r.cultivo;s.reloj=r.reloj
      if(cmd.tipo==='reanudar')l.cartel='Cerrado'
      return r.eventos
    }
  }
  return ev(cmd.tipo)
}
export function crearDoble(almacen,base=inicial()){
  const llave='invernadero:02c:demo:1'
  let fallo=false
  function leer(k=llave){
    try{const s=JSON.parse(almacen?.getItem(k)??'null');return s?.version===1&&s.logistica&&s.cultivo?s:null}
    catch{fallo=true;return null}
  }
  let estado=leer()??base
  const oyentes=new Set()
  function enviar(comando){
    const {revision,opId,tipo}=comando
    const error=codigo=>({ok:false,codigo,eventos:[],revision:estado.revision})
    const disco=leer()
    if(disco&&disco.revision!==estado.revision)estado=disco
    if(Object.hasOwn(estado.recibos,opId))return estado.recibos[opId]
    if(revision!==estado.revision)return error('REVISION')
    const s=tipo==='nueva'?inicial():tipo==='recuperar'?leer(llave+':copia'):structuredClone(estado)
    if(!s)return error('SIN_COPIA')
    try{
      const eventos=['nueva','recuperar'].includes(tipo)?[]:aplicar(s,structuredClone(comando))
      s.revision=revision+1
      const r={ok:true,codigo:'OK',revision:s.revision,eventos}
      if(tipo!=='avanzar')s.recibos[opId]=r
      if(Object.keys(s.recibos).length>250)delete s.recibos[Object.keys(s.recibos)[0]]
      try{
        if(tipo!=='avanzar'&&tipo!=='reanudar'&&estado.logistica.perfil)
          almacen?.setItem(llave+':copia',JSON.stringify(estado))
        almacen?.setItem(llave,JSON.stringify(s))
      }catch{fallo=true;return error('GUARDADO')}
      estado=s
      for(const fn of oyentes)fn(estado,eventos)
      return r
    }catch(e){if(!/^[A-Z_]+$/.test(e.message))throw e;return error(e.message)}
  }
  return {leer:()=>estado,get sinGuardado(){return fallo||!almacen},
    suscribir(fn){oyentes.add(fn);return ()=>oyentes.delete(fn)},
    enviar:async cmd=>enviar(cmd)}
}
