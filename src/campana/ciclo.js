import {inicio,reducirCultivo,recipiente,clave,especies,objetivo} from '../cultivo/index.js'
import {exigir} from '../logistica/base.js'

// El banco contiene más especies que recetas agronómicas. En la campaña
// se conserva la especie del catálogo y se le asigna una de las seis curvas
// de crecimiento. No se transforma el SKU ni el órgano de propagación.
function curva(ficha){
 if(Object.hasOwn(especies,ficha.id))return ficha.id
 if(['Suculentas','Cactus','Crasas y agaves'].includes(ficha.grupo))return 'echeveria_elegans'
 if(ficha.riego==='Escaso')return 'lavandula_angustifolia'
 if(['Raíces','Reservas y frutales','Bulbos y flora de Chile'].includes(ficha.grupo))return 'solanum_tuberosum_tps'
 if(['Frutos','Legumbres','Árboles y arbustos frutales'].includes(ficha.grupo))return 'solanum_lycopersicum_cherry'
 return ficha.grupo.includes('jardín')||ficha.grupo.includes('Jardín')?'tagetes_patula':'lactuca_sativa_hoja'
}
function ejecutar(ciclo,tipo,payload){
 const {sede,revision}=ciclo
 const r=reducirCultivo(ciclo,{version:1,sede,revision,actor:'local',opId:'ciclo-'+revision,tipo,payload})
 exigir(r.ok,r.codigo,'Revisa el sustrato y el riego antes de continuar.')
 ciclo.revision++
 ciclo.cultivo=r.cultivo
 return r
}
function preparar(ciclo,tipo,volumen){
 const destino={sede:ciclo.sede,soporte:tipo+'-'+ciclo.id,columna:0,fila:0}
 const receta=especies[ciclo.curva]
 const m=recipiente(destino,tipo,receta,{especie:receta.id,volumen})
 // La mezcla viene húmeda. El jugador aporta el resto hasta el centro
 // del intervalo ideal usando el depósito de la regadera.
 m.agua=volumen*.003*(tipo==='alveolo'?receta.germen[0]:receta.agua[0])
 ciclo.cultivo.medios[clave(destino)]=m
 return destino
}
export function plantar(e,p,ficha){
 const id=p.planta,lote=p.lote,perfil=curva(ficha)
 const ciclo={id,sede:e.sede,revision:0,semilla:e.semilla,curva:perfil,cultivo:inicio(),
  logistica:{lotes:{[lote]:{especie:perfil,cantidad:1,vigor:1,viabilidad:1}}}}
 const destino=preparar(ciclo,'alveolo',50)
 const r=ejecutar(ciclo,'sembrar',{destino,id,lote})
 exigir(r.consumos.length===1&&r.consumos[0].id===lote&&r.consumos[0].cantidad===1,'SIN_STOCK')
 ciclo.logistica.lotes[lote].cantidad=0
 p.ciclo=ciclo
}
export function hidratar(p){
 const c=p.ciclo, planta=c.cultivo.plantas[c.id],destino=planta.ubicacion
 const m=c.cultivo.medios[clave(destino)]
 const ml=m.volumen*.003*objetivo(especies[c.curva],m.tipo)-m.agua
 if(ml>0){
  ejecutar(c,'regar',{accion:'llenar',ml})
  ejecutar(c,'regar',{destino,ml})
 }
 p.regada=true
}
export function crecer(p){
 if(p.fase!=='cultivo'||!p.regada)return
 const c=p.ciclo, f=especies[c.curva]
 const etapas=[
  [f.alCajon,'lista_para_cajon','cajon',39950],
  [f.elegir-f.alCajon,'lista_para_enmacetar','maceta',700],
  [f.venta-f.elegir,'apta_venta']
 ]
 // En modo por jornadas, una atención equivale a una o varias fases
 // completas. Se trasplanta el mismo ejemplar y se conserva el cepellón.
 const hasta=Math.floor((p.diasTotal-p.dias+1)*3/p.diasTotal)
 for(let i=Math.floor((p.diasTotal-p.dias)*3/p.diasTotal);i<hasta;i++){
  const [segundos,espera,tipo,volumen]=etapas[i]
  ejecutar(c,'avanzar',{segundos:segundos+1,inactiva:true})
  exigir(c.cultivo.plantas[c.id].espera===espera,'ETAPA','El ejemplar aún no alcanza la fase prevista.')
  if(tipo)ejecutar(c,'trasplantar',{id:c.id,destino:preparar(c,tipo,volumen)})
 }
 p.regada=false
 p.dias--
 if(!p.dias)p.fase='listo'
}
