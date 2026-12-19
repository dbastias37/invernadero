import {especies,sortear} from './especies.js'
import {avanzar,entrar,refrescar} from './tiempo.js'
import {apto,clave,extraer,preparar,regar,unir,validar} from './medio.js'
import {tratar,abonar} from './sanidad.js'
import {equipos,niveles,hora} from './luz.js'
export {especies,fuentes} from './especies.js'
export {fichaVisual,inspeccion,problemas} from './sanidad.js'
export {clave,recipiente,humedad,objetivo} from './medio.js'
export {hora,pares} from './luz.js'

export function inicio(ultimoUTC=null){
  return {seg:0,activo:0,ultimoUTC,plantas:{},medios:{},luces:{},intentos:{},cosechas:{},kWh:0,
    depositos:{regadera:{capacidad:4000,agua:0},balde:{capacidad:10000,agua:0},aspersor:{capacidad:1000,agua:0}},
    balance:{llave:0,evaporado:0,consumido:0,drenado:0},resumen:[]}
}
const idValido=id=>typeof id==='string'&&/^[a-zA-Z0-9_.:-]+$/.test(id)&&!(id in Object.prototype)
function validarUbicacion(u,sede){
  validar(u&&u.sede===sede&&idValido(u.soporte)&&[u.columna??0,u.fila??0].every(n=>Number.isInteger(n)&&n>=0))
}
function sembrar(c,estado,x,consumos){
  const lote=estado.logistica?.lotes?.[x.lote]??estado.logistica?.inventario?.[x.lote]
  const especie=lote?.especie??lote?.sku?.split('.')[1],f=especies[especie]
  validar(lote&&f&&idValido(x.lote)&&idValido(x.id)&&!c.plantas[x.id]&&lote.cantidad!==0,'SIN_STOCK')
  validar((lote.vigor==null||Number.isFinite(lote.vigor)&&lote.vigor>0&&lote.vigor<=2)&&
    (lote.viabilidad==null||lote.viabilidad>=0&&lote.viabilidad<=1))
  const m=c.medios[clave(x.destino)]
  apto(m,'alveolo',f)
  const profundidad=x.profundidadMm??f.mm[0]
  validar(Number.isFinite(profundidad)&&profundidad>=f.mm[0]&&profundidad<=f.mm[1],'PROFUNDIDAD')
  validar(!x.propagacion||x.propagacion==='semilla'||(x.propagacion==='TPS'&&f.producto==='papas'))
  const n=c.intentos[x.lote]??0, guiada=!Object.values(c.plantas).some(p=>p.especie===especie&&p.guiada)
  const semilla=sortear({...lote,linea:lote.linea??lote.sku?.split('.')[2]},[estado.semilla??74129,x.lote,n].join('/'),guiada)
  c.intentos[x.lote]=n+1
  m.especie=especie
  const p=c.plantas[x.id]={id:x.id,lote:x.lote,especie,ubicacion:x.destino,profundidadMm:profundidad,
    ...semilla,sku:'planta.'+especie,variante:{acabado:'viva'},salud:100,estres:0,edadSeg:0,desarrolloSeg:0,
    ajusteTrasplante:1,venta:'sin_exhibir',historial:[],problemas:{},exposicion:{},organos:[],cicatrices:[]}
  entrar(p,0,c.seg)
  consumos.push({id:x.lote,cantidad:1,unidad:'u'})
}
function trasplantar(c,p,x,actor,ocupada,traslados,consumos){
  const f=especies[p.especie],origen=p.ubicacion
  const alCajon=p.espera==='lista_para_cajon'
  validar(alCajon||p.espera==='lista_para_enmacetar'||p.indice>=5,'ETAPA')
  if(x.accion==='producir'){
    validar(p.espera==='lista_para_enmacetar'&&!p.enMano,'ETAPA')
    const m=c.medios[clave(origen)]
    if(f.producto==='papas'&&m.profundidadMm<400){
      validar(x.collar&&x.insumo,'APORCA')
      consumos.push({id:x.collar,cantidad:1,unidad:'u'},{id:x.insumo,cantidad:24000,unidad:'mL'})
      m.profundidadMm=400;m.aporcaMl=24000
    }
    entrar(p,5,c.seg);return
  }
  if(x.accion==='cancelar'){
    validar(p.enMano&&p.enMano.actor===actor,'ETAPA')
    const {bola,desde}=p.enMano
    unir(c,c.medios[clave(desde)],bola)
    p.ubicacion=desde;p.espera=p.enMano.espera;delete p.enMano
  }else{
    if(!p.enMano){
      validar(x.accion!=='asentar'&&!Object.values(c.plantas).some(q=>q.enMano?.actor===actor),'OCUPADO')
      p.enMano={bola:extraer(c.medios[clave(origen)]),desde:origen,actor,espera:p.espera}
      p.ubicacion={sede:origen.sede,soporte:'mano-'+actor}
      p.espera??='en_mano'
    }else validar(x.accion!=='extraer'&&actor===p.enMano.actor,'OCUPADO')
    if(x.accion!=='extraer'){
      validar(x.destino&&!ocupada(clave(x.destino)),'OCUPADO')
      const m=c.medios[clave(x.destino)]
      apto(m,alCajon?'cajon':'maceta',f,p.enMano.bola.volumen)
      validar(Math.abs(x.desnivelMm??0)<=5,'PROFUNDIDAD')
      unir(c,m,p.enMano.bola);m.especie=p.especie
      p.ubicacion=x.destino;delete p.enMano
      p.ajusteTrasplante=x.lesion?.8:1
      entrar(p,alCajon?3:4,c.seg)
    }
  }
  traslados.push({id:p.id,origen,destino:p.ubicacion})
}
function cosechar(c,p,emitir){
  validar(p.espera==='lista_cosecha'&&!p.cuarentena&&!p.enMano&&!p.final,'ETAPA')
  const f=especies[p.especie],id=p.id+'.cosecha.'+(p.cortes=(p.cortes||0)+1)
  c.cosechas[id]={id,origen:p.id,lote:p.lote,producto:f.producto,seg:c.seg,
    unidades:f.producto==='papas'?[1,2,3].map(i=>id+'.'+i):[id]}
  p.historial.push({seg:c.seg,texto:'Cosecha · '+f.producto})
  if(!f.ciclo){p.final=true;p.fase='cosechada';p.espera=null}
  else entrar(p,p.indice,c.seg,f.ciclo)
  emitir('cosecha_lista',c.cosechas[id],c.seg)
}
function configurar(c,x,sede){
  validar(idValido(x.id)&&Object.hasOwn(equipos,x.equipo)&&Object.hasOwn(niveles,x.nivel))
  validar([x.inicio,x.fin].every(n=>Number.isFinite(n)&&n>=0&&n<24))
  validar(Array.isArray(x.celdas)&&x.celdas.length>0&&(x.equipo==='hps'||x.celdas.length<=2))
  validar(x.celdas.some(k=>c.medios[k]?.ubicacion.sede===sede)&&new Set(x.celdas).size===x.celdas.length)
  for(let i=0;i<x.celdas.length;i++){
    const [local,soporte,col,fila]=x.celdas[i].split('/')
    validar(local===sede&&idValido(soporte)&&[col,fila].every(v=>/^\d+$/.test(v)))
    if(i%2){
      const [,grupo,x0,y0]=x.celdas[i-1].split('/')
      validar(soporte===grupo&&Math.abs(x0-col)+Math.abs(y0-fila)===1)
    }
  }
  validar(x.captacion==null||Number.isFinite(x.captacion)&&x.captacion>=0&&x.captacion<=1)
  validar(!x.pesos||Array.isArray(x.pesos)&&x.pesos.every(Number.isFinite))
  c.luces[x.id]=x
}
export function reducirCultivo(estado,comando){
  const {opId,tipo,sede,actor}=comando
  const consumos=[],traslados=[],eventos=[]
  const error=codigo=>({ok:false,codigo,cultivo:estado.cultivo,consumos:[],traslados:[],eventos:[]})
  if(estado.revision!==comando.revision)return error('REVISION')
  if(comando.version!==1||sede!==estado.sede||!idValido(actor)||!opId)return error('INCOMPATIBLE')
  const c=structuredClone({...inicio(estado.reloj?.ultimoUTC),...estado.cultivo})
  const x=structuredClone(comando.payload??{})
  const emitir=(tipo,datos,seg)=>eventos.push({version:1,opId,tipo,sede,datos:{...datos,seg}})
  const ocupada=k=>Object.values(c.plantas).some(p=>!p.final&&(clave(p.ubicacion)===k||
    p.enMano&&clave(p.enMano.desde)===k))
  function planta(id){
    const p=c.plantas[id]
    validar(p&&!p.final&&p.ubicacion.sede===sede,'ETAPA')
    return p
  }
  try{
    if(x.destino)validarUbicacion(x.destino,sede)
    if(x.destinos)for(const d of x.destinos)validarUbicacion(d.destino,sede)
    switch(tipo){
      case 'avanzar':case 'reanudar':avanzar(c,x,sede,tipo==='reanudar',emitir);break
      case 'preparar':preparar(c,x,consumos,ocupada);break
      case 'sembrar':
        validar(!ocupada(clave(x.destino)),'OCUPADO')
        sembrar(c,estado,x,consumos);break
      case 'regar':regar(c,x,consumos);break
      case 'nutrir':abonar(c.medios[clave(planta(x.id).ubicacion)],x.componente,x,consumos);break
      case 'iluminar':configurar(c,x,sede);break
      case 'tratar':{
        const ids=[...new Set(x.ids??[x.id])]
        validar(ids.length)
        for(const id of ids)tratar(c,planta(id),x,consumos)
        break
      }
      case 'trasplantar':trasplantar(c,planta(x.id),x,actor,ocupada,traslados,consumos);break
      case 'cosechar':cosechar(c,planta(x.id),emitir);break
      default:return error('INCOMPATIBLE')
    }
    refrescar(c)
    emitir('cultivo_actualizado',{id:x.id??'',accion:tipo},c.seg)
    eventos.sort((a,b)=>a.datos.seg-b.datos.seg||((a.datos.id??'')<(b.datos.id??'')?-1:
      (a.datos.id??'')>(b.datos.id??'')?1:0))
    return {ok:true,codigo:'OK',cultivo:c,consumos,traslados,eventos,
      reloj:{...estado.reloj,seg:c.seg,hora:hora(c.seg),ultimoUTC:c.ultimoUTC}}
  }catch(e){
    if(e instanceof TypeError||/^[A-Z_]+$/.test(e.message))return error(e instanceof TypeError?'INCOMPATIBLE':e.message)
    throw e
  }
}
